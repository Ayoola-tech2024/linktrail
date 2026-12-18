import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateApiKey } from "@/lib/api-keys";
import { getDb } from "@/lib/db";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";
import { CreateLinkSchema } from "@/lib/types";

const APP_ORIGIN = "https://linktrail.damisile.name.ng";
const SERVER_INFO = {
  name: "linktrail-mcp",
  version: "1.0.0",
};
const PROTOCOL_VERSION = "2024-11-05";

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
      "List all Smart Links in the authenticated LinkTrail workspace with human click counts.",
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
    name: "get_stats",
    description:
      "Get summary analytics for the workspace: human visitors, human events, bots filtered, top sources, and top pages.",
    inputSchema: {
      type: "object",
      properties: {},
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
          description: "Optional source filter (e.g. 'instagram', 'linkedin').",
        },
      },
      additionalProperties: false,
    },
  },
] as const;

function jsonRpcResult(id: string | number | null, result: unknown) {
  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    result,
  });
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
    { status }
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

export async function GET() {
  return NextResponse.json({
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
    protocol: "Model Context Protocol (Streamable HTTP)",
    auth: "Authorization: Bearer <YOUR_LINKTRAIL_API_KEY>",
    tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
    docs: `${APP_ORIGIN}/llms.txt`,
  });
}

export async function POST(request: NextRequest) {
  const auth = await authenticateApiKey(request);
  if (!auth) {
    return jsonRpcError(
      null,
      -32001,
      "Unauthorized. Provide a valid LinkTrail API key in 'Authorization: Bearer lt_live_...'.",
      401
    );
  }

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

  // Notifications have no id and require 202 Accepted / empty body
  if (method.startsWith("notifications/")) {
    return new NextResponse(null, { status: 202 });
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
            short_url: `${APP_ORIGIN}/r/${r.slug}`,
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
                short_url: `${APP_ORIGIN}/r/${link.slug}`,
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

        case "delete_link": {
          const DeleteSchema = z.object({
            id: z.string().uuid().optional(),
            slug: z.string().trim().min(1).max(64).optional(),
          });
          const parsed = DeleteSchema.safeParse(args);
          if (!parsed.success || (!parsed.data.id && !parsed.data.slug)) {
            return jsonRpcResult(
              id,
              toolText("Provide either 'slug' or 'id' to delete a link.", true)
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

        case "get_stats": {
          const [summaryRows, sourceRows, pageRows] = await Promise.all([
            sql`
              select
                count(distinct e.session_id) filter (where e.is_bot = false)::int as human_visitors,
                count(*) filter (where e.is_bot = false)::int as human_events,
                count(*) filter (where e.is_bot = true)::int as bots_filtered
              from public.events e
              left join public.links l on l.id = e.link_id
              where e.owner_user_id = ${uid} or l.user_id = ${uid}
            `,
            sql`
              select coalesce(l.source_tag, e.properties->>'source_tag', 'Direct') as name, count(*)::int as count
              from public.events e
              left join public.links l on l.id = e.link_id
              where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                and e.is_bot = false and e.event_name = 'link_click'
              group by 1 order by count desc limit 5
            `,
            sql`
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

        case "get_recent_timelines": {
          const rawLimit = Number(args.limit ?? 10);
          const limit = Number.isFinite(rawLimit)
            ? Math.min(25, Math.max(1, Math.round(rawLimit)))
            : 10;
          const sourceFilter =
            typeof args.source === "string" && args.source.trim()
              ? args.source.trim().toLowerCase()
              : null;

          const eventRows = (await sql`
            select
              e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
              e.country, e.city, e.device, e.is_bot, e.created_at,
              l.slug as link_slug, l.source_tag as link_source
            from public.events e
            left join public.links l on l.id = e.link_id
            where (e.owner_user_id = ${uid} or l.user_id = ${uid})
              and e.is_bot = false
            order by e.created_at desc
            limit 150
          `) as RawEventRow[];

          let sessions = buildSessionTimelines(eventRows, 25);
          if (sourceFilter) {
            sessions = sessions.filter((s) =>
              s.source.toLowerCase().includes(sourceFilter)
            );
          }
          sessions = sessions.slice(0, limit);

          return jsonRpcResult(
            id,
            toolText({
              count: sessions.length,
              sessions: sessions.map((s) => ({
                location: s.location,
                device: s.device,
                source: s.source,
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
