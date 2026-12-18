import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  AdminDashboard,
  type AdminLinkRow,
  type AdminStats,
} from "@/components/AdminDashboard";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";

export const metadata: Metadata = {
  title: "Dashboard — LinkTrail",
  robots: { index: false, follow: false },
};

const APP_ORIGIN = "https://linktrail.damisile.name.ng";

async function DashboardContent() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const isSuperAdmin = session.role === "admin";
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

    if (isSuperAdmin) {
      const [linkRows, summaryRows, sourceRows, pageRows, eventRows] =
        await Promise.all([
          sql`
            select
              l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.created_at,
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
            select coalesce(l.source_tag, e.properties->>'source_tag', 'Direct') as name, count(*)::int as count
            from public.events e
            left join public.links l on l.id = e.link_id
            where e.is_bot = false and e.event_name = 'link_click'
            group by 1 order by count desc limit 5
          `,
          sql`
            select coalesce(path, '/') as path, count(*)::int as count
            from public.events
            where is_bot = false and event_name = 'pageview'
            group by 1 order by count desc limit 5
          `,
          sql`
            select
              e.id, e.session_id, e.link_id, e.event_name, e.site, e.path, e.properties,
              e.country, e.city, e.device, e.is_bot, e.created_at,
              l.slug as link_slug, l.source_tag as link_source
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
    } else {
      const uid = session.userId;
      const [linkRows, summaryRows, sourceRows, pageRows, eventRows] =
        await Promise.all([
          sql`
            select
              l.id, l.slug, l.destination_url, l.source_tag, l.notify_on_click, l.created_at,
              count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
            from public.links l
            left join public.events e on e.link_id = l.id
            where l.user_id = ${uid}
            group by l.id
            order by l.created_at desc
          `,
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
          sql`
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
    }
  } catch (err) {
    console.error("Failed to load user dashboard data:", err);
  }

  const sessions = buildSessionTimelines(rawEvents, 20);

  return (
    <AdminDashboard
      initialLinks={links}
      stats={stats}
      sessions={sessions}
      appOrigin={APP_ORIGIN}
      workspaceLabel={session.name}
      embedKey={isSuperAdmin ? null : session.userId}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAF9] text-sm text-slate-500 dark:bg-[#090D16] dark:text-slate-400">
          Loading your LinkTrail workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
