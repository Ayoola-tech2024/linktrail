import { Suspense } from "react";
import type { Metadata } from "next";
import {
  AdminDashboard,
  type AdminLinkRow,
  type AdminStats,
} from "@/components/AdminDashboard";
import { AdminLogin } from "@/components/AdminLogin";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";

export const metadata: Metadata = {
  title: "Admin Dashboard — LinkTrail",
  robots: { index: false, follow: false },
};

const APP_ORIGIN = "https://linktrail.damisile.name.ng";

async function AdminContent() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLogin />;
  }

  let links: AdminLinkRow[] = [];
  let rawEvents: RawEventRow[] = [];
  let stats: AdminStats = {
    humanVisitors: 0,
    humanEvents: 0,
    botsFiltered: 0,
    topSources: [],
    topPages: [],
  };

  try {
    const sql = getDb();

    const [linkRows, summaryRows, sourceRows, pageRows, eventRows] =
      await Promise.all([
        sql`
          select
            l.id,
            l.slug,
            l.destination_url,
            l.source_tag,
            l.notify_on_click,
            l.created_at,
            count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
          from public.links l
          left join public.events e on e.link_id = l.id
          group by l.id
          order by l.created_at desc
        `,
        sql`
          select
            count(distinct session_id) filter (where is_bot = false)::int as human_visitors,
            count(*) filter (where is_bot = false)::int as human_events,
            count(*) filter (where is_bot = true)::int as bots_filtered
          from public.events
        `,
        sql`
          select
            coalesce(l.source_tag, e.properties->>'source_tag', 'Direct') as name,
            count(*)::int as count
          from public.events e
          left join public.links l on l.id = e.link_id
          where e.is_bot = false and e.event_name = 'link_click'
          group by 1
          order by count desc
          limit 5
        `,
        sql`
          select
            coalesce(path, '/') as path,
            count(*)::int as count
          from public.events
          where is_bot = false and event_name = 'pageview'
          group by 1
          order by count desc
          limit 5
        `,
        sql`
          select
            e.id,
            e.session_id,
            e.link_id,
            e.event_name,
            e.site,
            e.path,
            e.properties,
            e.country,
            e.city,
            e.device,
            e.is_bot,
            e.created_at,
            l.slug as link_slug,
            l.source_tag as link_source
          from public.events e
          left join public.links l on l.id = e.link_id
          where e.is_bot = false
          order by e.created_at desc
          limit 150
        `,
      ]);

    links = linkRows as AdminLinkRow[];
    const s = (summaryRows[0] ?? {}) as {
      human_visitors?: number;
      human_events?: number;
      bots_filtered?: number;
    };

    stats = {
      humanVisitors: s.human_visitors ?? 0,
      humanEvents: s.human_events ?? 0,
      botsFiltered: s.bots_filtered ?? 0,
      topSources: sourceRows as { name: string; count: number }[],
      topPages: pageRows as { path: string; count: number }[],
    };

    rawEvents = eventRows as RawEventRow[];
  } catch (err) {
    console.error("Failed to load admin dashboard data:", err);
  }

  const sessions = buildSessionTimelines(rawEvents, 20);

  return (
    <AdminDashboard
      initialLinks={links}
      stats={stats}
      sessions={sessions}
      appOrigin={APP_ORIGIN}
    />
  );
}

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9] text-sm text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
      Loading LinkTrail Admin...
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminContent />
    </Suspense>
  );
}
