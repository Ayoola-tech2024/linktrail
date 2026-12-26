import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateApiKey } from "@/lib/api-keys";
import { getDb } from "@/lib/db";
import { getAppOrigin } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";
import { CreateLinkSchema, SlugSchema, UpdateLinkSchema } from "@/lib/types";

const SERVER_INFO = {
  name: "truetraffic-mcp",
  version: "1.1.0",
};
const PROTOCOL_VERSION = "2024-11-05";

const RangeSchema = z.enum(["24h", "7d", "30d", "all"]).default("7d");
type RangeKey = z.infer<typeof RangeSchema>;

const RANGE_HOURS: Record<Exclude<RangeKey, "all">, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
};

function getSinceIso(range: RangeKey): string | null {
  if (range === "all") return null;
  return new Date(Date.now() - RANGE_HOURS[range] * 60 * 60 * 1000).toISOString();
}

function isMissingTableError(err: unknown): boolean {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code?: unknown }).code) === "42P01";
  }
  return false;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const MCP_TOOLS = [
  {
    name: "list_links",
    description:
      "List all Smart Links in the authenticated TrueTraffic workspace with human click counts.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "create_link",
    description:
      "Create a new branded Smart Link (/r/<slug>) that tracks clicks, edge location, and stitches visitor sessions.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description:
            "Short link ending (letters, numbers, hyphens, underscores). Example: 'shop-drop'",
        },
        destination_url: {
          type: "string",
          description:
            "Full destination URL starting with http:// or https://.",
        },
        source_tag: {
          type: "string",
          description:
            "Label for where the link is shared (e.g. 'instagram', 'whatsapp', 'linkedin', 'email').",
        },
        notify_on_click: {
          type: "boolean",
          description:
            "Whether to send Telegram/Discord alerts when a real human clicks this link.",
          default: false,
        },
      },
      required: ["slug", "destination_url", "source_tag"],
      additionalProperties: false,
    },
  },
  {
    name: "update_link",
    description:
      "Update an existing Smart Link's slug, destination URL, source tag, or alert setting.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "UUID of the link to update.",
        },
        current_slug: {
          type: "string",
          description: "Current slug of the link to update (if id is not provided).",
        },
        slug: {
          type: "string",
          description: "New slug for the link.",
        },
        destination_url: {
          type: "string",
          description: "New destination URL starting with http:// or https://.",
        },
        source_tag: {
          type: "string",
          description: "New attribution source tag.",
        },
        notify_on_click: {
          type: "boolean",
          description: "Whether to send alerts when a human clicks this link.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "delete_link",
    description: "Delete a Smart Link by its slug or UUID.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "Slug of the link to delete (e.g. 'shop-drop').",
        },
        id: {
          type: "string",
          description: "UUID of the link to delete.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_link_stats",
    description:
      "Get detailed click, conversion, and top referrer breakdown for a single Smart Link.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "UUID of the Smart Link.",
        },
        slug: {
          type: "string",
          description: "Slug of the Smart Link.",
        },
        range: {
          type: "string",
          enum: ["24h", "7d", "30d", "all"],
          description: "Optional time range filter. Defaults to '30d'.",
          default: "30d",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_stats",
    description:
      "Get summary analytics for the workspace: human visitors, human events, bots filtered, top sources, and top pages.",
    inputSchema: {
      type: "object",
      properties: {
        range: {
          type: "string",
          enum: ["24h", "7d", "30d", "all"],
          description: "Optional time range filter. Defaults to '7d'.",
          default: "7d",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_ai_crawler_stats",
    description:
      "Get AI crawler & AEO/GEO analytics (Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, search engines, social previews) logged silently without triggering alerts.",
    inputSchema: {
      type: "object",
      properties: {
        range: {
          type: "string",
          enum: ["24h", "7d", "30d", "all"],
          description: "Optional time range filter. Defaults to '7d'.",
          default: "7d",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_recent_timelines",
    description:
      "Get recent compact, plain-English visitor session timelines stitched across Smart Link clicks and on-page behavior.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of sessions to return (1–25). Defaults to 10.",
          default: 10,
        },
        source: {
          type: "string",
          description: "Optional source filter (e.g. 'instagram', 'linkedin', 'chatgpt').",
        },
        range: {
          type: "string",
          enum: ["24h", "7d", "30d", "all"],
          description: "Optional time range filter. Defaults to '7d'.",
          default: "7d",
        },
      },
      additionalProperties: false,
    },
  },
] as const;

function jsonRpcResult(id: string | number | null, result: unknown) {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id,
      result,
    },
    { headers: CORS_HEADERS }
  );
}

function jsonRpcError(
  id: string | number | null,
  code: number,
  message: string,
  status = 200
) {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id,
      error: { code, message },
    },
    { status, headers: CORS_HEADERS }
  );
}

function toolText(data: unknown, isError = false) {
  return {
    content: [
      {
        type: "text",
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  const appOrigin = getAppOrigin(request);
  return NextResponse.json(
    {
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      protocol: "Model Context Protocol (Streamable HTTP)",
      auth: "Authorization: Bearer <YOUR_TRUETRAFFIC_API_KEY>",
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      docs: `${appOrigin}/llms.txt`,
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const ipRl = checkRateLimit(`mcp-ip:${ip}`, 60, 60_000);
  if (!ipRl.allowed) {
    return jsonRpcError(
      null,
      -32000,
      "Rate limit exceeded. Maximum 60 requests per minute.",
      429
    );
  }

  const appOrigin = getAppOrigin(request);

  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON", 400);
  }

  const id = body.id ?? null;
  const method = body.method;
  const params = body.params ?? {};

  if (!method) {
    return jsonRpcError(id, -32600, "Invalid Request: missing method", 400);
  }

  // Allow unauthenticated MCP discovery (handshake, ping, notifications, tool schemas)
  // so directories like Glama can inspect tools cleanly. All tools/call requests still require an API key.
  if (method.startsWith("notifications/")) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {
        tools: {},
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: MCP_TOOLS });
  }

  if (method === "tools/call") {
    const auth = await authenticateApiKey(request);
    if (!auth) {
      return jsonRpcError(
        id,
        -32001,
        "Unauthorized. Provide a valid TrueTraffic API key in 'Authorization: Bearer lt_live_...'.",
        401
      );
    }

    const keyRl = checkRateLimit(`mcp-key:${auth.keyId}`, 60, 60_000);
    if (!keyRl.allowed) {
      return jsonRpcError(
        id,
        -32000,
        "Rate limit exceeded for this API key. Maximum 60 requests per minute.",
        429
      );
    }

    const toolName = String(params.name ?? "");
    const args =
      params.arguments && typeof params.arguments === "object"
        ? (params.arguments as Record<string, unknown>)
        : {};
    const sql = getDb();
    const uid = auth.userId;

    try {
      switch (toolName) {
        case "list_links": {
          const rows = await sql`
            select
              l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.created_at,
              count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as human_clicks
            from public.links l
            left join public.events e on e.link_id = l.id
            where l.user_id = ${uid}
            group by l.id
            order by l.created_at desc
          `;
          const links = rows.map((r) => ({
            ...r,
            short_url: `${appOrigin}/r/${r.slug}`,
          }));
          return jsonRpcResult(id, toolText({ count: links.length, links }));
        }

        case "create_link": {
          const parsed = CreateLinkSchema.safeParse(args);
          if (!parsed.success) {
            return jsonRpcResult(
              id,
              toolText(
                parsed.error.issues[0]?.message || "Invalid link arguments",
                true
              )
            );
          }
          const { slug, destination_url, source_tag, notify_on_click } =
            parsed.data;
          try {
            const rows = await sql`
              insert into public.links (slug, destination_url, source_tag, notify_on_click, user_id)
              values (${slug}, ${destination_url}, ${source_tag}, ${notify_on_click}, ${uid})
              returning id, slug, destination_url, source_tag, notify_on_click, created_at
            `;
            const link = rows[0];
            return jsonRpcResult(
              id,
              toolText({
                created: true,
                short_url: `${appOrigin}/r/${link.slug}`,
                link,
              })
            );
          } catch (err: unknown) {
            const pgCode =
              typeof err === "object" && err !== null && "code" in err
                ? String((err as { code?: unknown }).code)
                : "";
            if (pgCode === "23505") {
              return jsonRpcResult(
                id,
                toolText(`Slug "/r/${slug}" is already taken.`, true)
              );
            }
            throw err;
          }
        }

        case "update_link": {
          const LookupSchema = z.object({
            id: z.string().uuid().optional(),
            current_slug: SlugSchema.optional(),
          });
          const lookup = LookupSchema.safeParse({
            id: args.id,
            current_slug: args.current_slug,
          });
          if (
            !lookup.success ||
            (!lookup.data.id && !lookup.data.current_slug)
          ) {
            return jsonRpcResult(
              id,
              toolText(
                "Provide either 'id' or 'current_slug' to identify the link to update.",
                true
              )
            );
          }

          const patchParsed = UpdateLinkSchema.safeParse({
            ...(args.slug !== undefined ? { slug: args.slug } : {}),
            ...(args.destination_url !== undefined
              ? { destination_url: args.destination_url }
              : {}),
            ...(args.source_tag !== undefined
              ? { source_tag: args.source_tag }
              : {}),
            ...(args.notify_on_click !== undefined
              ? { notify_on_click: args.notify_on_click }
              : {}),
          });
          if (!patchParsed.success) {
            return jsonRpcResult(
              id,
              toolText(
                patchParsed.error.issues[0]?.message ||
                  "Provide at least one valid field to update.",
                true
              )
            );
          }

          const existingRows = (lookup.data.id
            ? await sql`
                select id, slug, destination_url, source_tag, notify_on_click
                from public.links
                where id = ${lookup.data.id} and user_id = ${uid}
                limit 1
              `
            : await sql`
                select id, slug, destination_url, source_tag, notify_on_click
                from public.links
                where slug = ${lookup.data.current_slug!} and user_id = ${uid}
                limit 1
              `) as {
            id: string;
            slug: string;
            destination_url: string;
            source_tag: string;
            notify_on_click: boolean;
          }[];

          const existing = existingRows[0];
          if (!existing) {
            return jsonRpcResult(
              id,
              toolText("Link not found in your workspace.", true)
            );
          }

          const nextSlug = patchParsed.data.slug ?? existing.slug;
          const nextDest =
            patchParsed.data.destination_url ?? existing.destination_url;
          const nextSource = patchParsed.data.source_tag ?? existing.source_tag;
          const nextNotify =
            patchParsed.data.notify_on_click ?? existing.notify_on_click;

          try {
            const updatedRows = await sql`
              update public.links
              set
                slug = ${nextSlug},
                destination_url = ${nextDest},
                source_tag = ${nextSource},
                notify_on_click = ${nextNotify}
              where id = ${existing.id} and user_id = ${uid}
              returning id, slug, destination_url, source_tag, notify_on_click, created_at
            `;
            const link = updatedRows[0];
            return jsonRpcResult(
              id,
              toolText({
                updated: true,
                short_url: `${appOrigin}/r/${link.slug}`,
                link,
              })
            );
          } catch (err: unknown) {
            const pgCode =
              typeof err === "object" && err !== null && "code" in err
                ? String((err as { code?: unknown }).code)
                : "";
            if (pgCode === "23505") {
              return jsonRpcResult(
                id,
                toolText(`Slug "/r/${nextSlug}" is already taken.`, true)
              );
            }
            throw err;
          }
        }

        case "delete_link": {
          const DeleteSchema = z.object({
            id: z.string().uuid().optional(),
            slug: SlugSchema.optional(),
          });
          const parsed = DeleteSchema.safeParse(args);
          if (!parsed.success || (!parsed.data.id && !parsed.data.slug)) {
            return jsonRpcResult(
              id,
              toolText(
                parsed.success
                  ? "Provide either 'slug' or 'id' to delete a link."
                  : parsed.error.issues[0]?.message || "Invalid link identifier.",
                true
              )
            );
          }

          const deleted = parsed.data.id
            ? await sql`
                delete from public.links
                where id = ${parsed.data.id} and user_id = ${uid}
                returning id, slug
              `
            : await sql`
                delete from public.links
                where slug = ${parsed.data.slug!} and user_id = ${uid}
                returning id, slug
              `;

          if (deleted.length === 0) {
            return jsonRpcResult(
              id,
              toolText("Link not found in your workspace.", true)
            );
          }
          return jsonRpcResult(
            id,
            toolText({ deleted: true, link: deleted[0] })
          );
        }

        case "get_link_stats": {
          const LinkStatsSchema = z.object({
            id: z.string().uuid().optional(),
            slug: SlugSchema.optional(),
            range: z.enum(["24h", "7d", "30d", "all"]).optional().default("30d"),
          });
          const parsed = LinkStatsSchema.safeParse(args);
          if (!parsed.success || (!parsed.data.id && !parsed.data.slug)) {
            return jsonRpcResult(
              id,
              toolText(
                parsed.success
                  ? "Provide either 'slug' or 'id' to inspect link stats."
                  : parsed.error.issues[0]?.message || "Invalid arguments.",
                true
              )
            );
          }

          const linkRows = (parsed.data.id
            ? await sql`
                select id, slug, destination_url, source_tag, notify_on_click, created_at
                from public.links
                where id = ${parsed.data.id} and user_id = ${uid}
                limit 1
              `
            : await sql`
                select id, slug, destination_url, source_tag, notify_on_click, created_at
                from public.links
                where slug = ${parsed.data.slug!} and user_id = ${uid}
                limit 1
              `) as {
            id: string;
            slug: string;
            destination_url: string;
            source_tag: string;
            notify_on_click: boolean;
            created_at: string;
          }[];

          const link = linkRows[0];
          if (!link) {
            return jsonRpcResult(
              id,
              toolText("Link not found in your workspace.", true)
            );
          }

          const sinceIso = getSinceIso(parsed.data.range);
          const [summaryRows, referrerRows, countryRows] = await Promise.all([
            sinceIso
              ? sql`
                  select
                    count(*) filter (where event_name = 'link_click' and is_bot = false)::int as human_clicks,
                    count(distinct session_id) filter (where is_bot = false)::int as unique_visitors,
                    count(*) filter (where is_bot = false and event_name not in ('pageview', 'link_click', 'dwell', 'human_verified', 'heartbeat'))::int as conversions,
                    count(*) filter (where is_bot = true)::int as bots_filtered,
                    max(created_at) filter (where is_bot = false) as last_clicked_at
                  from public.events
                  where link_id = ${link.id} and created_at >= ${sinceIso}
                `
              : sql`
                  select
                    count(*) filter (where event_name = 'link_click' and is_bot = false)::int as human_clicks,
                    count(distinct session_id) filter (where is_bot = false)::int as unique_visitors,
                    count(*) filter (where is_bot = false and event_name not in ('pageview', 'link_click', 'dwell', 'human_verified', 'heartbeat'))::int as conversions,
                    count(*) filter (where is_bot = true)::int as bots_filtered,
                    max(created_at) filter (where is_bot = false) as last_clicked_at
                  from public.events
                  where link_id = ${link.id}
                `,
            sinceIso
              ? sql`
                  select coalesce(referrer_host, 'Direct') as referrer, count(*)::int as count
                  from public.events
                  where link_id = ${link.id} and is_bot = false and created_at >= ${sinceIso}
                  group by 1 order by count desc limit 5
                `
              : sql`
                  select coalesce(referrer_host, 'Direct') as referrer, count(*)::int as count
                  from public.events
                  where link_id = ${link.id} and is_bot = false
                  group by 1 order by count desc limit 5
                `,
            sinceIso
              ? sql`
                  select coalesce(country, 'Unknown') as country, count(*)::int as count
                  from public.events
                  where link_id = ${link.id} and is_bot = false and created_at >= ${sinceIso}
                  group by 1 order by count desc limit 5
                `
              : sql`
                  select coalesce(country, 'Unknown') as country, count(*)::int as count
                  from public.events
                  where link_id = ${link.id} and is_bot = false
                  group by 1 order by count desc limit 5
                `,
          ]);

          return jsonRpcResult(
            id,
            toolText({
              range: parsed.data.range,
              link: {
                ...link,
                short_url: `${appOrigin}/r/${link.slug}`,
              },
              stats: summaryRows[0] ?? {
                human_clicks: 0,
                unique_visitors: 0,
                conversions: 0,
                bots_filtered: 0,
                last_clicked_at: null,
              },
              top_referrers: referrerRows,
              top_countries: countryRows,
            })
          );
        }

        case "get_stats": {
          const parsed = z.object({ range: RangeSchema }).safeParse(args);
          const range = parsed.success ? parsed.data.range : "7d";
          const sinceIso = getSinceIso(range);

          const [summaryRows, sourceRows, pageRows] = await Promise.all([
            sinceIso
              ? sql`
                  select
                    count(distinct e.session_id) filter (where e.is_bot = false)::int as human_visitors,
                    count(*) filter (where e.is_bot = false)::int as human_events,
                    count(*) filter (where e.is_bot = true)::int as bots_filtered
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                    and e.created_at >= ${sinceIso}
                `
              : sql`
                  select
                    count(distinct e.session_id) filter (where e.is_bot = false)::int as human_visitors,
                    count(*) filter (where e.is_bot = false)::int as human_events,
                    count(*) filter (where e.is_bot = true)::int as bots_filtered
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where e.owner_user_id = ${uid} or l.user_id = ${uid}
                `,
            sinceIso
              ? sql`
                  select coalesce(l.source_tag, e.utm_source, e.referrer_host, e.properties->>'source_tag', 'Direct') as name, count(*)::int as count
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                    and e.is_bot = false and e.event_name in ('link_click', 'human_verified')
                    and e.created_at >= ${sinceIso}
                  group by 1 order by count desc limit 5
                `
              : sql`
                  select coalesce(l.source_tag, e.utm_source, e.referrer_host, e.properties->>'source_tag', 'Direct') as name, count(*)::int as count
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                    and e.is_bot = false and e.event_name in ('link_click', 'human_verified')
                  group by 1 order by count desc limit 5
                `,
            sinceIso
              ? sql`
                  select coalesce(e.path, '/') as path, count(*)::int as count
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                    and e.is_bot = false and e.event_name = 'pageview'
                    and e.created_at >= ${sinceIso}
                  group by 1 order by count desc limit 5
                `
              : sql`
                  select coalesce(e.path, '/') as path, count(*)::int as count
                  from public.events e
                  left join public.links l on l.id = e.link_id
                  where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                    and e.is_bot = false and e.event_name = 'pageview'
                  group by 1 order by count desc limit 5
                `,
          ]);

          return jsonRpcResult(
            id,
            toolText({
              range,
              ...(summaryRows[0] ?? {
                human_visitors: 0,
                human_events: 0,
                bots_filtered: 0,
              }),
              top_sources: sourceRows,
              top_pages: pageRows,
            })
          );
        }

        case "get_ai_crawler_stats": {
          const parsed = z.object({ range: RangeSchema }).safeParse(args);
          const range = parsed.success ? parsed.data.range : "7d";
          const sinceIso = getSinceIso(range);

          try {
            const [summaryRows, byBot, byPath] = await Promise.all([
              sinceIso
                ? sql`
                    select
                      count(*)::int as total_hits,
                      count(*) filter (where bot_category = 'ai_crawler')::int as ai_crawler_hits,
                      count(*) filter (where bot_category = 'search_engine')::int as search_engine_hits,
                      count(*) filter (where bot_category = 'social_preview')::int as social_preview_hits,
                      count(distinct bot_name)::int as unique_bots,
                      count(distinct coalesce(path, '/'))::int as unique_paths
                    from public.crawler_events
                    where owner_user_id = ${uid} and created_at >= ${sinceIso}
                  `
                : sql`
                    select
                      count(*)::int as total_hits,
                      count(*) filter (where bot_category = 'ai_crawler')::int as ai_crawler_hits,
                      count(*) filter (where bot_category = 'search_engine')::int as search_engine_hits,
                      count(*) filter (where bot_category = 'social_preview')::int as social_preview_hits,
                      count(distinct bot_name)::int as unique_bots,
                      count(distinct coalesce(path, '/'))::int as unique_paths
                    from public.crawler_events
                    where owner_user_id = ${uid}
                  `,
              sinceIso
                ? sql`
                    select bot_name, bot_category, count(*)::int as hits, max(created_at) as last_seen_at
                    from public.crawler_events
                    where owner_user_id = ${uid} and created_at >= ${sinceIso}
                    group by bot_name, bot_category
                    order by hits desc limit 20
                  `
                : sql`
                    select bot_name, bot_category, count(*)::int as hits, max(created_at) as last_seen_at
                    from public.crawler_events
                    where owner_user_id = ${uid}
                    group by bot_name, bot_category
                    order by hits desc limit 20
                  `,
              sinceIso
                ? sql`
                    select coalesce(path, '/') as path, count(*)::int as hits, count(distinct bot_name)::int as bot_count
                    from public.crawler_events
                    where owner_user_id = ${uid} and created_at >= ${sinceIso}
                    group by coalesce(path, '/')
                    order by hits desc limit 20
                  `
                : sql`
                    select coalesce(path, '/') as path, count(*)::int as hits, count(distinct bot_name)::int as bot_count
                    from public.crawler_events
                    where owner_user_id = ${uid}
                    group by coalesce(path, '/')
                    order by hits desc limit 20
                  `,
            ]);

            return jsonRpcResult(
              id,
              toolText({
                range,
                summary: summaryRows[0] ?? {
                  total_hits: 0,
                  ai_crawler_hits: 0,
                  search_engine_hits: 0,
                  social_preview_hits: 0,
                  unique_bots: 0,
                  unique_paths: 0,
                },
                by_bot: byBot,
                by_path: byPath,
              })
            );
          } catch (err) {
            if (isMissingTableError(err)) {
              return jsonRpcResult(
                id,
                toolText({
                  range,
                  migration_required: true,
                  message:
                    "The crawler_events table has not been migrated yet. Run scripts/migrate-db.mjs to enable AEO/GEO crawler analytics.",
                  summary: {
                    total_hits: 0,
                    ai_crawler_hits: 0,
                    search_engine_hits: 0,
                    social_preview_hits: 0,
                    unique_bots: 0,
                    unique_paths: 0,
                  },
                  by_bot: [],
                  by_path: [],
                })
              );
            }
            throw err;
          }
        }

        case "get_recent_timelines": {
          const TimelinesSchema = z.object({
            limit: z.coerce.number().int().min(1).max(25).optional().default(10),
            source: z.string().trim().max(128).optional(),
            range: RangeSchema,
          });
          const parsed = TimelinesSchema.safeParse(args);
          if (!parsed.success) {
            return jsonRpcResult(
              id,
              toolText(
                parsed.error.issues[0]?.message || "Invalid timeline arguments.",
                true
              )
            );
          }

          const { limit, range } = parsed.data;
          const sourceFilter = parsed.data.source
            ? parsed.data.source.toLowerCase()
            : null;
          const sinceIso = getSinceIso(range);

          const eventRows = (sinceIso
            ? await sql`
                select
                  e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                  e.country, e.city, e.device, e.is_bot, e.created_at,
                  e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                  l.slug as link_slug, l.source_tag as link_source
                from public.events e
                left join public.links l on l.id = e.link_id
                where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                  and e.is_bot = false
                  and e.created_at >= ${sinceIso}
                order by e.created_at desc
                limit 250
              `
            : await sql`
                select
                  e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                  e.country, e.city, e.device, e.is_bot, e.created_at,
                  e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                  l.slug as link_slug, l.source_tag as link_source
                from public.events e
                left join public.links l on l.id = e.link_id
                where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                  and e.is_bot = false
                order by e.created_at desc
                limit 250
              `) as RawEventRow[];

          let sessions = buildSessionTimelines(eventRows, 25);
          if (sourceFilter) {
            sessions = sessions.filter(
              (s) =>
                s.source.toLowerCase().includes(sourceFilter) ||
                (s.aiReferralEngine?.toLowerCase().includes(sourceFilter) ?? false) ||
                (s.referrerHost?.toLowerCase().includes(sourceFilter) ?? false)
            );
          }
          sessions = sessions.slice(0, limit);

          return jsonRpcResult(
            id,
            toolText({
              range,
              count: sessions.length,
              sessions: sessions.map((s) => ({
                location: s.location,
                device: s.device,
                source: s.source,
                referrer: s.referrerHost ?? null,
                utm_source: s.utmSource ?? null,
                utm_campaign: s.utmCampaign ?? null,
                human_score: s.humanScore ?? null,
                human_verified: s.isHumanVerified ?? false,
                last_time: s.lastTime,
                events_count: s.rawEventCount,
                max_scroll_pct: s.maxScroll,
                read_time: s.totalDwellLabel ?? null,
                steps: s.items.map((item) => `${item.time} ${item.sentence}`),
              })),
            })
          );
        }

        default:
          return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
      }
    } catch (err) {
      console.error(`MCP tool "${toolName}" failed:`, err);
      return jsonRpcResult(
        id,
        toolText(`Tool "${toolName}" failed due to a server error.`, true)
      );
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
