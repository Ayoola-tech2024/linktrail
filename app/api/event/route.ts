import { after, NextRequest, NextResponse } from "next/server";
import { computeHumanScore, extractAttribution } from "@/lib/attribution";
import { isValidUuid } from "@/lib/auth";
import { classifyRequest, parseDevice } from "@/lib/bot";
import { buildCorsHeaders, isOriginAllowed } from "@/lib/cors";
import { getDb } from "@/lib/db";
import {
  dispatchAlert,
  getWorkspaceNotificationSettings,
  HIGH_VALUE_EVENTS,
} from "@/lib/notify";
import { getPlanDefinition } from "@/lib/plans";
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

  const normalizedPath = (parsed.data.path ?? "")
    .trim()
    .split(/[?#]/, 1)[0]
    .toLowerCase();
  const isOwnInternalPath =
    !parsed.data.owner_id &&
    (normalizedPath === "/dashboard" ||
      normalizedPath.startsWith("/dashboard/") ||
      normalizedPath === "/admin" ||
      normalizedPath.startsWith("/admin/"));
  if (isOwnInternalPath) {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders,
    });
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

  const {
    session_id,
    event_name,
    owner_id,
    site,
    path,
    referrer,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    utm_content,
    ref_param,
    webdriver,
    properties,
  } = parsed.data;

  const userAgent = request.headers.get("user-agent");
  const country = request.headers.get("x-vercel-ip-country");
  const region = decodeEdgeHeader(request.headers.get("x-vercel-ip-country-region"));
  const city = decodeEdgeHeader(request.headers.get("x-vercel-ip-city"));
  const asn = request.headers.get("x-vercel-ip-as-number");
  const acceptLanguage = request.headers.get("accept-language");
  const secFetchMode = request.headers.get("sec-fetch-mode");
  const headerReferer = request.headers.get("referer");

  const classification = classifyRequest({
    userAgent,
    asn,
    acceptLanguage,
    secFetchMode,
    webdriver: webdriver === true || properties.webdriver === true,
  });

  const device = classification.isBot ? "Bot" : parseDevice(userAgent);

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

  // Merge top-level attribution fields into properties for extractAttribution
  const mergedProps: Record<string, unknown> = {
    ...(properties ?? {}),
    ...(utm_source ? { utm_source } : {}),
    ...(utm_medium ? { utm_medium } : {}),
    ...(utm_campaign ? { utm_campaign } : {}),
    ...(utm_term ? { utm_term } : {}),
    ...(utm_content ? { utm_content } : {}),
    ...(ref_param ? { ref_param } : {}),
  };

  const attribution = extractAttribution({
    referrer: referrer ?? headerReferer ?? null,
    path: path ?? null,
    properties: mergedProps,
    site: resolvedSite,
  });

  after(async () => {
    try {
      // Silent AEO/GEO & bot logging path: never alert Telegram/Discord.
      if (classification.isBot) {
        try {
          await sql`
            insert into public.crawler_events (
              owner_user_id,
              link_id,
              site,
              path,
              bot_name,
              bot_category,
              detection_reason,
              user_agent,
              asn,
              country,
              region,
              city
            )
            values (
              ${owner_id ?? null},
              ${null},
              ${resolvedSite},
              ${path ?? null},
              ${classification.botName ?? "Unknown Bot"},
              ${classification.botCategory},
              ${classification.reason},
              ${userAgent ? userAgent.slice(0, 512) : null},
              ${asn},
              ${country},
              ${region},
              ${city}
            )
          `;
        } catch (crawlerErr) {
          console.error("Silent crawler_events insert failed:", crawlerErr);
        }
        return;
      }

      const initialRows = (await sql`
        select link_id, owner_user_id
        from public.events
        where session_id = ${session_id}
        order by created_at asc
        limit 1
      `) as { link_id: string | null; owner_user_id: string | null }[];

      const linkId = initialRows[0]?.link_id ?? null;
      const ownerUserId = owner_id ?? initialRows[0]?.owner_user_id ?? null;

      // Enforce monthly human event cap per workspace plan (fail open on transient error)
      if (ownerUserId && isValidUuid(ownerUserId)) {
        try {
          const settings = await getWorkspaceNotificationSettings(ownerUserId);
          const plan = getPlanDefinition(settings?.plan);
          const monthRows = await sql`
            select count(*)::int as cnt
            from public.events
            where owner_user_id = ${ownerUserId}::uuid
              and is_bot = false
              and created_at >= date_trunc('month', now())
          `;
          const usedThisMonth = Number(
            (monthRows[0] as { cnt?: number })?.cnt ?? 0
          );
          if (usedThisMonth >= plan.maxEventsPerMonth) {
            return;
          }
        } catch {
          // Fail open if usage lookup fails transiently
        }
      }

      const signalTrigger =
        typeof properties.signal_trigger === "string"
          ? properties.signal_trigger
          : null;
      const dwellMs =
        typeof properties.dwell_ms === "number" ? properties.dwell_ms : 0;
      const scrollDepth =
        event_name.startsWith("scroll_")
          ? Number(event_name.replace("scroll_", "")) || 0
          : typeof properties.depth === "number"
            ? properties.depth
            : 0;

      const isHumanVerifiedEvent = event_name === "human_verified";
      const hasPointerOrKey =
        signalTrigger === "pointermove" ||
        signalTrigger === "touchstart" ||
        signalTrigger === "keydown";
      const hasScroll = signalTrigger === "scroll" || scrollDepth > 0;

      const humanScore = computeHumanScore({
        hasPointerOrKey,
        hasScroll,
        maxScroll: scrollDepth,
        dwellMs,
        webdriver: webdriver === true || properties.webdriver === true,
        isDatacenterAsn: classification.isDatacenterAsn,
        hasAcceptLanguage: Boolean(acceptLanguage && acceptLanguage.trim()),
        isVerifiedSignal: isHumanVerifiedEvent,
      });

      const propertiesJson = JSON.stringify(mergedProps);

      // Insert into public.events (with new M1 columns; fallback if unmigrated DB)
      try {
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
            region,
            city,
            device,
            is_bot,
            referrer,
            referrer_host,
            utm_source,
            utm_medium,
            utm_campaign,
            utm_term,
            utm_content,
            ref_param,
            asn,
            user_agent,
            bot_name,
            bot_category,
            human_score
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
            ${region},
            ${city},
            ${device},
            ${false},
            ${attribution.referrer},
            ${attribution.referrerHost},
            ${attribution.utmSource},
            ${attribution.utmMedium},
            ${attribution.utmCampaign},
            ${attribution.utmTerm},
            ${attribution.utmContent},
            ${attribution.refParam},
            ${asn},
            ${userAgent ? userAgent.slice(0, 512) : null},
            ${classification.botName},
            ${classification.botCategory},
            ${humanScore}
          )
        `;
      } catch {
        // Fallback insert for databases pending scripts/migrate-db.mjs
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
            ${false}
          )
        `;
      }

      // Atomic session rollup + alert deduplication
      let sessionAlertClaimed = false;
      let sessionRollupOk = false;
      let effectiveScore = humanScore;

      try {
        const pageviewInc = event_name === "pageview" ? 1 : 0;
        const dwellInc = event_name === "dwell" ? Math.max(0, Math.round(dwellMs)) : 0;

        const upserted = (await sql`
          insert into public.sessions (
            session_id,
            owner_user_id,
            link_id,
            site,
            entry_path,
            first_referrer,
            first_referrer_host,
            utm_source,
            utm_medium,
            utm_campaign,
            ref_param,
            country,
            region,
            city,
            device,
            asn,
            is_bot,
            is_human_verified,
            human_score,
            pageview_count,
            max_scroll,
            total_dwell_ms
          )
          values (
            ${session_id},
            ${ownerUserId},
            ${linkId},
            ${resolvedSite},
            ${path ?? null},
            ${attribution.referrer},
            ${attribution.referrerHost},
            ${attribution.utmSource},
            ${attribution.utmMedium},
            ${attribution.utmCampaign},
            ${attribution.refParam},
            ${country},
            ${region},
            ${city},
            ${device},
            ${asn},
            ${false},
            ${isHumanVerifiedEvent},
            ${humanScore},
            ${pageviewInc},
            ${scrollDepth},
            ${dwellInc}
          )
          on conflict (session_id) do update set
            owner_user_id = coalesce(public.sessions.owner_user_id, excluded.owner_user_id),
            link_id = coalesce(public.sessions.link_id, excluded.link_id),
            first_referrer = coalesce(public.sessions.first_referrer, excluded.first_referrer),
            first_referrer_host = coalesce(public.sessions.first_referrer_host, excluded.first_referrer_host),
            utm_source = coalesce(public.sessions.utm_source, excluded.utm_source),
            utm_medium = coalesce(public.sessions.utm_medium, excluded.utm_medium),
            utm_campaign = coalesce(public.sessions.utm_campaign, excluded.utm_campaign),
            ref_param = coalesce(public.sessions.ref_param, excluded.ref_param),
            is_human_verified = public.sessions.is_human_verified or excluded.is_human_verified,
            human_score = greatest(public.sessions.human_score, excluded.human_score),
            pageview_count = public.sessions.pageview_count + excluded.pageview_count,
            max_scroll = greatest(public.sessions.max_scroll, excluded.max_scroll),
            total_dwell_ms = public.sessions.total_dwell_ms + excluded.total_dwell_ms,
            last_seen_at = now()
          returning human_score
        `) as { human_score: number }[];

        sessionRollupOk = true;
        if (typeof upserted[0]?.human_score === "number") {
          effectiveScore = upserted[0].human_score;
        }

        if (isHumanVerifiedEvent) {
          const claimed = (await sql`
            update public.sessions
            set alert_sent_at = now()
            where session_id = ${session_id}
              and alert_sent_at is null
            returning session_id
          `) as { session_id: string }[];
          sessionAlertClaimed = claimed.length > 0;
        }
      } catch (sessionErr) {
        console.error("Session upsert failed (non-fatal):", sessionErr);
      }

      const isConversion = HIGH_VALUE_EVENTS.has(event_name);
      const shouldDispatch =
        isConversion ||
        event_name === "link_click" ||
        (isHumanVerifiedEvent && (sessionRollupOk ? sessionAlertClaimed : true));

      if (!shouldDispatch) {
        return;
      }

      await dispatchAlert({
        eventName: event_name,
        ownerUserId,
        site: resolvedSite,
        path: path ?? null,
        country,
        region,
        city,
        device,
        sessionId: session_id,
        isBot: false,
        isDatacenterAsn: classification.isDatacenterAsn,
        referrer: attribution.referrer,
        referrerHost: attribution.referrerHost,
        utmSource: attribution.utmSource,
        utmMedium: attribution.utmMedium,
        utmCampaign: attribution.utmCampaign,
        refParam: attribution.refParam,
        aiReferralEngine: attribution.aiReferralEngine,
        humanScore: effectiveScore,
        properties: mergedProps,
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
