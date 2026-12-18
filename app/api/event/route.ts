import { after, NextRequest, NextResponse } from "next/server";
import { isBotUserAgent, parseDevice } from "@/lib/bot";
import { buildCorsHeaders, isOriginAllowed } from "@/lib/cors";
import { dispatchAlert } from "@/lib/notify";
import { decodeEdgeHeader } from "@/lib/redirect";
import { getSupabaseAdmin } from "@/lib/supabase";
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

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (err) {
    console.error("Supabase configuration error in /api/event:", err);
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503, headers: corsHeaders }
    );
  }

  const { session_id, event_name, site, path, properties } = parsed.data;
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
      // Attempt to stitch link_id from the session's initial link_click event
      const { data: initialClick } = await supabase
        .from("events")
        .select("link_id")
        .eq("session_id", session_id)
        .not("link_id", "is", null)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      const { error: insertError } = await supabase.from("events").insert({
        session_id,
        link_id: initialClick?.link_id ?? null,
        event_name,
        site: resolvedSite,
        path: path ?? null,
        properties,
        country,
        city,
        device,
        is_bot: isBot,
      });

      if (insertError) {
        console.error("Failed to persist event:", insertError);
      }

      await dispatchAlert({
        eventName: event_name,
        site: resolvedSite,
        path: path ?? null,
        country,
        city,
        device,
        sessionId: session_id,
        isBot,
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
