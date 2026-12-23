import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  AdminDashboard,
  type AdminLinkRow,
  type AdminStats,
} from "@/components/AdminDashboard";
import type { RangeKey, TrafficChartPoint } from "@/components/dashboard/types";
import { detectAiReferral } from "@/lib/attribution";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAppOrigin } from "@/lib/env";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

function parseRange(raw: string | string[] | undefined): RangeKey {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val === "24h" || val === "7d" || val === "30d" || val === "all") {
    return val;
  }
  return "7d";
}

function getSinceIso(range: RangeKey): string | null {
  if (range === "all") return null;
  const hours =
    range === "24h" ? 24 : range === "7d" ? 24 * 7 : 24 * 30;
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function isMissingSchemaError(err: unknown): boolean {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = String((err as { code?: unknown }).code);
    return code === "42703" || code === "42P01";
  }
  return false;
}

function buildChartBuckets(
  events: { created_at: string; is_bot: boolean }[],
  crawlerTimestamps: string[],
  range: RangeKey
): TrafficChartPoint[] {
  const bucketMap = new Map<string, { label: string; human: number; bot: number; sortKey: number }>();

  const toBucket = (iso: string) => {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return null;
    if (range === "24h") {
      const hour = d.getUTCHours();
      const label = `${String(hour).padStart(2, "0")}:00`;
      const dayKey = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}-${hour}`;
      return { key: dayKey, label, sortKey: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour)).getTime() };
    }
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
    return { key, label, sortKey: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).getTime() };
  };

  for (const ev of events) {
    const b = toBucket(ev.created_at);
    if (!b) continue;
    const entry = bucketMap.get(b.key) ?? {
      label: b.label,
      human: 0,
      bot: 0,
      sortKey: b.sortKey,
    };
    if (ev.is_bot) entry.bot += 1;
    else entry.human += 1;
    bucketMap.set(b.key, entry);
  }

  for (const ts of crawlerTimestamps) {
    const b = toBucket(ts);
    if (!b) continue;
    const entry = bucketMap.get(b.key) ?? {
      label: b.label,
      human: 0,
      bot: 0,
      sortKey: b.sortKey,
    };
    entry.bot += 1;
    bucketMap.set(b.key, entry);
  }

  return Array.from(bucketMap.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .slice(-14)
    .map(({ label, human, bot }) => ({ label, human, bot }));
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const sp = await searchParams;
  const range = parseRange(sp.range);
  const sinceIso = getSinceIso(range);
  const appOrigin = getAppOrigin();
  const isSuperAdmin = session.role === "admin";
  const uid = session.userId;

  let links: AdminLinkRow[] = [];
  let rawEvents: RawEventRow[] = [];
  let chartEvents: { created_at: string; is_bot: boolean }[] = [];
  let crawlerTimestamps: string[] = [];
  let aiCrawlerCount = 0;
  let plan: "free" | "creator" | "pro" | "agency" = "free";
  let dbError: string | undefined;

  let stats: AdminStats = {
    humanVisitors: 0,
    humanEvents: 0,
    botsFiltered: 0,
    aiCrawlersDetected: 0,
    topSources: [],
    topPages: [],
  };

  try {
    const sql = getDb();

    // Core queries
    const linkRowsPromise = (async () => {
      try {
        return isSuperAdmin
          ? await sql`
              select
                l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.expires_at, l.max_clicks, l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              group by l.id
              order by l.created_at desc
            `
          : await sql`
              select
                l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.expires_at, l.max_clicks, l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              where l.user_id = ${uid}
              group by l.id
              order by l.created_at desc
            `;
      } catch {
        return isSuperAdmin
          ? await sql`
              select
                l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              group by l.id
              order by l.created_at desc
            `
          : await sql`
              select
                l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              where l.user_id = ${uid}
              group by l.id
              order by l.created_at desc
            `;
      }
    })();

    const summaryRowsPromise = isSuperAdmin
      ? sinceIso
        ? sql`
            select
              count(distinct session_id) filter (where is_bot = false)::int as human_visitors,
              count(*) filter (where is_bot = false)::int as human_events,
              count(*) filter (where is_bot = true)::int as bots_filtered
            from public.events
            where created_at >= ${sinceIso}
          `
        : sql`
            select
              count(distinct session_id) filter (where is_bot = false)::int as human_visitors,
              count(*) filter (where is_bot = false)::int as human_events,
              count(*) filter (where is_bot = true)::int as bots_filtered
            from public.events
          `
      : sinceIso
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
          `;

    const pageRowsPromise = isSuperAdmin
      ? sinceIso
        ? sql`
            select coalesce(path, '/') as path, count(*)::int as count
            from public.events
            where is_bot = false and event_name = 'pageview' and created_at >= ${sinceIso}
            group by 1 order by count desc limit 6
          `
        : sql`
            select coalesce(path, '/') as path, count(*)::int as count
            from public.events
            where is_bot = false and event_name = 'pageview'
            group by 1 order by count desc limit 6
          `
      : sinceIso
        ? sql`
            select coalesce(e.path, '/') as path, count(*)::int as count
            from public.events e
            left join public.links l on l.id = e.link_id
            where (e.owner_user_id = ${uid} or l.user_id = ${uid})
              and e.is_bot = false and e.event_name = 'pageview'
              and e.created_at >= ${sinceIso}
            group by 1 order by count desc limit 6
          `
        : sql`
            select coalesce(e.path, '/') as path, count(*)::int as count
            from public.events e
            left join public.links l on l.id = e.link_id
            where (e.owner_user_id = ${uid} or l.user_id = ${uid})
              and e.is_bot = false and e.event_name = 'pageview'
            group by 1 order by count desc limit 6
          `;

    const [linkRows, summaryRows, pageRows] = await Promise.all([
      linkRowsPromise,
      summaryRowsPromise,
      pageRowsPromise,
    ]);

    links = linkRows as AdminLinkRow[];

    // Enriched events query with graceful legacy fallback (42703 undefined_column)
    try {
      const eventRows = isSuperAdmin
        ? sinceIso
          ? await sql`
              select
                e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                e.country, e.region, e.city, e.device, e.is_bot, e.created_at,
                e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                l.slug as link_slug, l.source_tag as link_source
              from public.events e
              left join public.links l on l.id = e.link_id
              where e.is_bot = false and e.created_at >= ${sinceIso}
              order by e.created_at desc
              limit 250
            `
          : await sql`
              select
                e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                e.country, e.region, e.city, e.device, e.is_bot, e.created_at,
                e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                l.slug as link_slug, l.source_tag as link_source
              from public.events e
              left join public.links l on l.id = e.link_id
              where e.is_bot = false
              order by e.created_at desc
              limit 250
            `
        : sinceIso
          ? await sql`
              select
                e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                e.country, e.region, e.city, e.device, e.is_bot, e.created_at,
                e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                l.slug as link_slug, l.source_tag as link_source
              from public.events e
              left join public.links l on l.id = e.link_id
              where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                and e.is_bot = false and e.created_at >= ${sinceIso}
              order by e.created_at desc
              limit 250
            `
          : await sql`
              select
                e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
                e.country, e.region, e.city, e.device, e.is_bot, e.created_at,
                e.referrer, e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param, e.human_score,
                l.slug as link_slug, l.source_tag as link_source
              from public.events e
              left join public.links l on l.id = e.link_id
              where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                and e.is_bot = false
              order by e.created_at desc
              limit 250
            `;
      rawEvents = eventRows as RawEventRow[];
    } catch (evErr) {
      if (!isMissingSchemaError(evErr)) throw evErr;
      const legacyRows = isSuperAdmin
        ? await sql`
            select
              e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
              e.country, e.city, e.device, e.is_bot, e.created_at,
              l.slug as link_slug, l.source_tag as link_source
            from public.events e
            left join public.links l on l.id = e.link_id
            where e.is_bot = false
            order by e.created_at desc
            limit 200
          `
        : await sql`
            select
              e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
              e.country, e.city, e.device, e.is_bot, e.created_at,
              l.slug as link_slug, l.source_tag as link_source
            from public.events e
            left join public.links l on l.id = e.link_id
            where (e.owner_user_id = ${uid} or l.user_id = ${uid})
              and e.is_bot = false
            order by e.created_at desc
            limit 200
          `;
      rawEvents = legacyRows as RawEventRow[];
    }

    // Chart sample rows (both human & bot)
    try {
      const sampleRows = isSuperAdmin
        ? sinceIso
          ? await sql`
              select created_at, is_bot from public.events
              where created_at >= ${sinceIso}
              order by created_at desc
              limit 1000
            `
          : await sql`
              select created_at, is_bot from public.events
              order by created_at desc
              limit 1000
            `
        : sinceIso
          ? await sql`
              select e.created_at, e.is_bot from public.events e
              left join public.links l on l.id = e.link_id
              where (e.owner_user_id = ${uid} or l.user_id = ${uid})
                and e.created_at >= ${sinceIso}
              order by e.created_at desc
              limit 1000
            `
          : await sql`
              select e.created_at, e.is_bot from public.events e
              left join public.links l on l.id = e.link_id
              where e.owner_user_id = ${uid} or l.user_id = ${uid}
              order by e.created_at desc
              limit 1000
            `;
      chartEvents = sampleRows as { created_at: string; is_bot: boolean }[];
    } catch {
      chartEvents = [];
    }

    // AI Crawler count + timestamps (graceful fallback if table not yet migrated)
    try {
      const [crawlerCountRows, crawlerRecentRows] = await Promise.all([
        isSuperAdmin
          ? sinceIso
            ? sql`select count(*)::int as cnt from public.crawler_events where created_at >= ${sinceIso}`
            : sql`select count(*)::int as cnt from public.crawler_events`
          : sinceIso
            ? sql`select count(*)::int as cnt from public.crawler_events where owner_user_id = ${uid} and created_at >= ${sinceIso}`
            : sql`select count(*)::int as cnt from public.crawler_events where owner_user_id = ${uid}`,
        isSuperAdmin
          ? sinceIso
            ? sql`select created_at from public.crawler_events where created_at >= ${sinceIso} order by created_at desc limit 500`
            : sql`select created_at from public.crawler_events order by created_at desc limit 500`
          : sinceIso
            ? sql`select created_at from public.crawler_events where owner_user_id = ${uid} and created_at >= ${sinceIso} order by created_at desc limit 500`
            : sql`select created_at from public.crawler_events where owner_user_id = ${uid} order by created_at desc limit 500`,
      ]);
      aiCrawlerCount =
        ((crawlerCountRows[0] as { cnt?: number } | undefined)?.cnt) ?? 0;
      crawlerTimestamps = (crawlerRecentRows as { created_at: string }[]).map(
        (r) => r.created_at
      );
    } catch (cErr) {
      if (!isMissingSchemaError(cErr)) {
        console.error("Failed to load crawler summary:", cErr);
      }
    }

    // Workspace plan (graceful fallback if table not yet migrated)
    if (!isSuperAdmin && isValidUuid(uid)) {
      try {
        const planRows = await sql`
          select plan from public.workspace_settings where owner_user_id = ${uid} limit 1
        `;
        const rawPlan = (planRows[0] as { plan?: string } | undefined)?.plan;
        if (rawPlan === "creator" || rawPlan === "pro" || rawPlan === "agency") {
          plan = rawPlan;
        }
      } catch {
        plan = "free";
      }
    }

    // Derive Top Sources from sessions so referrer/UTM/AI referrals are included
    const sessionsForSources = buildSessionTimelines(rawEvents, 100);
    const sourceCounter = new Map<string, { count: number; isAiReferral: boolean }>();
    for (const s of sessionsForSources) {
      const label = s.source || "Direct";
      const prev = sourceCounter.get(label) ?? { count: 0, isAiReferral: false };
      prev.count += 1;
      if (s.aiReferralEngine || detectAiReferral(s.referrerHost)) {
        prev.isAiReferral = true;
      }
      sourceCounter.set(label, prev);
    }
    const topSources = Array.from(sourceCounter.entries())
      .map(([name, info]) => ({
        name,
        count: info.count,
        isAiReferral: info.isAiReferral,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const summary = (summaryRows[0] ?? {}) as {
      human_visitors?: number;
      human_events?: number;
      bots_filtered?: number;
    };

    stats = {
      humanVisitors: summary.human_visitors ?? 0,
      humanEvents: summary.human_events ?? 0,
      botsFiltered: summary.bots_filtered ?? 0,
      aiCrawlersDetected: aiCrawlerCount,
      topSources,
      topPages: pageRows as { path: string; count: number }[],
    };
  } catch (err) {
    console.error("Failed to load user dashboard data:", err);
    dbError =
      "We couldn't reach the database right now. Try refreshing in a moment.";
  }

  const sessions = buildSessionTimelines(rawEvents, 40);
  const chartData = buildChartBuckets(chartEvents, crawlerTimestamps, range);

  return (
    <AdminDashboard
      initialLinks={links}
      stats={stats}
      sessions={sessions}
      appOrigin={appOrigin}
      workspaceLabel={session.name}
      embedKey={isSuperAdmin ? null : session.userId}
      plan={plan}
      initialRange={range}
      chartData={chartData}
      dbError={dbError}
    />
  );
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9] text-sm text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
          Loading your TrueTraffic workspace...
        </div>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
