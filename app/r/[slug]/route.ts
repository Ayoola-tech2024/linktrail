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
    | "user_id"
  > | null = null;

  try {
    const rows = (await sql`
      select id, slug, destination_url, source_tag, notify_on_click, user_id
      from public.links
      where slug = ${parsedSlug.data}
      limit 1
    `) as Pick<
      LinkRecord,
      | "id"
      | "slug"
      | "destination_url"
      | "source_tag"
      | "notify_on_click"
      | "user_id"
    >[];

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
