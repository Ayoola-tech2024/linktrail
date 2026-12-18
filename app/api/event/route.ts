import { after, NextRequest, NextResponse } from "next/server";
import { isBotUserAgent, parseDevice } from "@/lib/bot";
import { buildCorsHeaders, isOriginAllowed } from "@/lib/cors";
import { getDb } from "@/lib/db";
import { dispatchAlert } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { decodeEdgeHeader } from "@/lib/redirect";
import { EventIngestSchema } from "@/lib/types";

const MAX_PAYLOAD_BYTES = 32 * 1024; // 32 KB

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!isOriginAllowed(origin, request)) {
    return new NextResponse(null, { status: 403 });
  }

  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(origin),
  });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!isOriginAllowed(origin, request)) {
    return NextResponse.json(
      { error: "Origin not allowed" },
      { status: 403 }
    );
  }

  const corsHeaders = buildCorsHeaders(origin);

  const ip = getClientIp(request);
  const rate = checkRateLimit(`event:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: corsHeaders }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413, headers: corsHeaders }
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400, headers: corsHeaders }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_PAYLOAD_BYTES) {
    return NextResponse.json(
      { error: "Payload exceeds 32 KB limit" },
      { status: 413, headers: corsHeaders }
    );
  }

  let jsonPayload: unknown;
  try {
    jsonPayload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON" },
      { status: 400, headers: corsHeaders }
    );
  }

  const parsed = EventIngestSchema.safeParse(jsonPayload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400, headers: corsHeaders }
    );
  }

  let sql;
  try {
    sql = getDb();
  } catch (err) {
    console.error("Database configuration error in /api/event:", err);
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503, headers: corsHeaders }
    );
  }

  const { session_id, event_name, owner_id, site, path, properties } =
    parsed.data;
  const userAgent = request.headers.get("user-agent");
  const isBot = isBotUserAgent(userAgent);
  const device = parseDevice(userAgent);
  const country = request.headers.get("x-vercel-ip-country");
  const city = decodeEdgeHeader(request.headers.get("x-vercel-ip-city"));

  const resolvedSite =
    site ||
    (origin
      ? (() => {
          try {
            return new URL(origin).host;
          } catch {
            return null;
          }
        })()
      : null);

  after(async () => {
    try {
      const initialRows = (await sql`
        select link_id, owner_user_id
        from public.events
        where session_id = ${session_id}
        order by created_at asc
        limit 1
      `) as { link_id: string | null; owner_user_id: string | null }[];

      const isFirstSessionEvent = initialRows.length === 0;
      const linkId = initialRows[0]?.link_id ?? null;
      const ownerUserId = owner_id ?? initialRows[0]?.owner_user_id ?? null;
      const propertiesJson = JSON.stringify(properties ?? {});

      await sql`
        insert into public.events (
          session_id,
          link_id,
          owner_user_id,
          event_name,
          site,
          path,
          properties,
          country,
          city,
          device,
          is_bot
        )
        values (
          ${session_id},
          ${linkId},
          ${ownerUserId},
          ${event_name},
          ${resolvedSite},
          ${path ?? null},
          ${propertiesJson}::jsonb,
          ${country},
          ${city},
          ${device},
          ${isBot}
        )
      `;

      const isNewDirectVisitor = isFirstSessionEvent && event_name === "pageview";

      await dispatchAlert({
        eventName: isNewDirectVisitor ? "new_visitor" : event_name,
        site: resolvedSite,
        path: path ?? null,
        country,
        city,
        device,
        sessionId: session_id,
        isBot,
        notifyOnClick: isNewDirectVisitor,
        properties,
      });
    } catch (err) {
      console.error("Background event ingestion failed:", err);
    }
  });

  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}
