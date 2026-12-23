import { after, NextRequest, NextResponse } from "next/server";
import { computeHumanScore, extractAttribution } from "@/lib/attribution";
import { classifyRequest, parseDevice } from "@/lib/bot";
import { getDb } from "@/lib/db";
import { dispatchAlert } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildRedirectUrl, decodeEdgeHeader } from "@/lib/redirect";
import { SlugSchema, type LinkRecord } from "@/lib/types";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`redirect:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { slug } = await context.params;
  const parsedSlug = SlugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    return NextResponse.json({ error: "Invalid link slug" }, { status: 404 });
  }

  let sql;
  try {
    sql = getDb();
  } catch (err) {
    console.error("Database configuration error in /r/[slug]:", err);
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503 }
    );
  }

  let link: Pick<
    LinkRecord,
    | "id"
    | "slug"
    | "destination_url"
    | "source_tag"
    | "notify_on_click"
    | "expires_at"
    | "max_clicks"
    | "user_id"
  > | null = null;

  try {
    let rows: Pick<
      LinkRecord,
      | "id"
      | "slug"
      | "destination_url"
      | "source_tag"
      | "notify_on_click"
      | "expires_at"
      | "max_clicks"
      | "user_id"
    >[];
    try {
      rows = (await sql`
        select id, slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, user_id
        from public.links
        where slug = ${parsedSlug.data}
        limit 1
      `) as typeof rows;
    } catch (colErr) {
      const code =
        typeof colErr === "object" && colErr !== null && "code" in colErr
          ? String((colErr as { code?: unknown }).code)
          : "";
      if (code === "42703") {
        rows = (await sql`
          select id, slug, destination_url, source_tag, notify_on_click, user_id
          from public.links
          where slug = ${parsedSlug.data}
          limit 1
        `) as typeof rows;
      } else {
        throw colErr;
      }
    }

    link = rows[0] ?? null;
  } catch (err) {
    console.error("Database lookup error in /r/[slug]:", err);
    return NextResponse.json(
      { error: "Failed to resolve link" },
      { status: 500 }
    );
  }

  if (!link) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  // Enforce optional expiration date
  if (link.expires_at && new Date(link.expires_at).getTime() <= Date.now()) {
    return new NextResponse(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Link Expired | TrueTraffic</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#090d16;color:#f8fafc;padding:24px;text-align:center}.card{max-width:420px;border:1px solid rgba(148,163,184,.2);border-radius:16px;padding:32px;background:#0f172a}a{color:#2dd4bf;text-decoration:none;font-weight:600}</style></head><body><div class="card"><h1 style="margin:0 0 8px;font-size:22px">This link has expired</h1><p style="margin:0 0 20px;color:#94a3b8;font-size:14px;line-height:1.5">The owner set an expiration date on <code style="color:#f8fafc">/r/${link.slug}</code>.</p><a href="https://truetraffic.damisile.name.ng">Powered by TrueTraffic &rarr;</a></div></body></html>`,
      {
        status: 410,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  // Enforce optional human click cap
  if (typeof link.max_clicks === "number" && link.max_clicks > 0) {
    try {
      const capRows = await sql`
        select count(*)::int as cnt
        from public.events
        where link_id = ${link.id} and event_name = 'link_click' and is_bot = false
      `;
      const usedClicks = Number((capRows[0] as { cnt?: number })?.cnt ?? 0);
      if (usedClicks >= link.max_clicks) {
        return new NextResponse(
          `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Link Limit Reached | TrueTraffic</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#090d16;color:#f8fafc;padding:24px;text-align:center}.card{max-width:420px;border:1px solid rgba(148,163,184,.2);border-radius:16px;padding:32px;background:#0f172a}a{color:#2dd4bf;text-decoration:none;font-weight:600}</style></head><body><div class="card"><h1 style="margin:0 0 8px;font-size:22px">Click limit reached</h1><p style="margin:0 0 20px;color:#94a3b8;font-size:14px;line-height:1.5">This Smart Link (<code style="color:#f8fafc">/r/${link.slug}</code>) has reached its maximum number of visits.</p><a href="https://truetraffic.damisile.name.ng">Powered by TrueTraffic &rarr;</a></div></body></html>`,
          {
            status: 410,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          }
        );
      }
    } catch {
      // Fail open on transient count errors so legitimate redirects never break
    }
  }

  const sessionId = crypto.randomUUID();
  const targetUrl = buildRedirectUrl(
    link.destination_url,
    request.nextUrl.searchParams,
    sessionId
  );

  if (!targetUrl) {
    return NextResponse.json(
      { error: "Invalid destination URL protocol" },
      { status: 400 }
    );
  }

  const userAgent = request.headers.get("user-agent");
  const country = request.headers.get("x-vercel-ip-country");
  const region = decodeEdgeHeader(request.headers.get("x-vercel-ip-country-region"));
  const city = decodeEdgeHeader(request.headers.get("x-vercel-ip-city"));
  const asn = request.headers.get("x-vercel-ip-as-number");
  const acceptLanguage = request.headers.get("accept-language");
  const secFetchMode = request.headers.get("sec-fetch-mode");
  const site = request.headers.get("host");
  const referer = request.headers.get("referer");

  const classification = classifyRequest({
    userAgent,
    asn,
    acceptLanguage,
    secFetchMode,
  });
  const device = classification.isBot ? "Bot" : parseDevice(userAgent);

  const search = request.nextUrl.search || "";
  const attribution = extractAttribution({
    referrer: referer,
    path: `/r/${link.slug}${search}`,
    properties: {},
    site,
  });

  const humanScore = classification.isBot
    ? 0
    : computeHumanScore({
        isDatacenterAsn: classification.isDatacenterAsn,
        hasAcceptLanguage: Boolean(acceptLanguage && acceptLanguage.trim()),
      });

  after(async () => {
    try {
      // Log bots silently to public.crawler_events without alerting Telegram/Discord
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
              ${link.user_id},
              ${link.id},
              ${site},
              ${`/r/${link.slug}`},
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
          console.error("Silent crawler_events insert failed in /r/[slug]:", crawlerErr);
        }
        return;
      }

      const propertiesObj: Record<string, unknown> = {
        source_tag: link.source_tag,
        destination_url: link.destination_url,
        ...(attribution.referrer ? { referrer: attribution.referrer } : {}),
        ...(attribution.utmSource ? { utm_source: attribution.utmSource } : {}),
        ...(attribution.utmMedium ? { utm_medium: attribution.utmMedium } : {}),
        ...(attribution.utmCampaign ? { utm_campaign: attribution.utmCampaign } : {}),
        ...(attribution.refParam ? { ref_param: attribution.refParam } : {}),
      };
      const properties = JSON.stringify(propertiesObj);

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
            ${sessionId},
            ${link.id},
            ${link.user_id},
            ${"link_click"},
            ${site},
            ${`/r/${link.slug}`},
            ${properties}::jsonb,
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
            ${sessionId},
            ${link.id},
            ${link.user_id},
            ${"link_click"},
            ${site},
            ${`/r/${link.slug}`},
            ${properties}::jsonb,
            ${country},
            ${city},
            ${device},
            ${false}
          )
        `;
      }

      try {
        await sql`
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
            human_score
          )
          values (
            ${sessionId},
            ${link.user_id},
            ${link.id},
            ${site},
            ${`/r/${link.slug}`},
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
            ${false},
            ${humanScore}
          )
          on conflict (session_id) do nothing
        `;
      } catch (sessionErr) {
        console.error("Session insert failed in /r/[slug] (non-fatal):", sessionErr);
      }

      await dispatchAlert({
        eventName: "link_click",
        ownerUserId: link.user_id,
        slug: link.slug,
        sourceTag: link.source_tag,
        site,
        path: `/r/${link.slug}`,
        country,
        region,
        city,
        device,
        sessionId,
        isBot: false,
        isDatacenterAsn: classification.isDatacenterAsn,
        notifyOnClick: link.notify_on_click,
        referrer: attribution.referrer,
        referrerHost: attribution.referrerHost,
        utmSource: attribution.utmSource,
        utmMedium: attribution.utmMedium,
        utmCampaign: attribution.utmCampaign,
        refParam: attribution.refParam,
        aiReferralEngine: attribution.aiReferralEngine,
        humanScore,
        properties: propertiesObj,
      });
    } catch (err) {
      console.error("Background redirect logging failed:", err);
    }
  });

  return NextResponse.redirect(targetUrl, {
    status: 307,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
