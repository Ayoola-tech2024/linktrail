import { NextRequest, NextResponse } from "next/server";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";

type RangeKey = "24h" | "7d" | "30d" | "all";

const RANGE_HOURS: Record<Exclude<RangeKey, "all">, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
};

function parseRange(raw: string | null): RangeKey {
  if (raw === "24h" || raw === "7d" || raw === "30d" || raw === "all") {
    return raw;
  }
  return "7d";
}

function getSinceIso(range: RangeKey): string | null {
  if (range === "all") return null;
  const ms = RANGE_HOURS[range] * 60 * 60 * 1000;
  return new Date(Date.now() - ms).toISOString();
}

function isMissingTableError(err: unknown): boolean {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code?: unknown }).code) === "42P01";
  }
  return false;
}

const EMPTY_SUMMARY = {
  totalHits: 0,
  aiCrawlerHits: 0,
  searchEngineHits: 0,
  socialPreviewHits: 0,
  uniqueBots: 0,
  uniquePaths: 0,
};

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = parseRange(request.nextUrl.searchParams.get("range"));
  const sinceIso = getSinceIso(range);
  const isAdmin = session.role === "admin";
  const ownerId = !isAdmin && isValidUuid(session.userId) ? session.userId : null;

  if (!isAdmin && !ownerId) {
    return NextResponse.json({
      range,
      summary: EMPTY_SUMMARY,
      byBot: [],
      byPath: [],
      recent: [],
    });
  }

  try {
    const sql = getDb();

    const [summaryRows, byBot, byPath, recent] = await Promise.all([
      isAdmin
        ? sinceIso
          ? sql`
              select
                count(*)::int as total_hits,
                count(*) filter (where bot_category = 'ai_crawler')::int as ai_crawler_hits,
                count(*) filter (where bot_category = 'search_engine')::int as search_engine_hits,
                count(*) filter (where bot_category = 'social_preview')::int as social_preview_hits,
                count(distinct bot_name)::int as unique_bots,
                count(distinct coalesce(path, '/'))::int as unique_paths
              from public.crawler_events
              where created_at >= ${sinceIso}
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
            `
        : sinceIso
          ? sql`
              select
                count(*)::int as total_hits,
                count(*) filter (where bot_category = 'ai_crawler')::int as ai_crawler_hits,
                count(*) filter (where bot_category = 'search_engine')::int as search_engine_hits,
                count(*) filter (where bot_category = 'social_preview')::int as social_preview_hits,
                count(distinct bot_name)::int as unique_bots,
                count(distinct coalesce(path, '/'))::int as unique_paths
              from public.crawler_events
              where owner_user_id = ${ownerId} and created_at >= ${sinceIso}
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
              where owner_user_id = ${ownerId}
            `,
      isAdmin
        ? sinceIso
          ? sql`
              select
                bot_name,
                bot_category,
                count(*)::int as hits,
                max(created_at) as last_seen_at
              from public.crawler_events
              where created_at >= ${sinceIso}
              group by bot_name, bot_category
              order by hits desc, last_seen_at desc
              limit 50
            `
          : sql`
              select
                bot_name,
                bot_category,
                count(*)::int as hits,
                max(created_at) as last_seen_at
              from public.crawler_events
              group by bot_name, bot_category
              order by hits desc, last_seen_at desc
              limit 50
            `
        : sinceIso
          ? sql`
              select
                bot_name,
                bot_category,
                count(*)::int as hits,
                max(created_at) as last_seen_at
              from public.crawler_events
              where owner_user_id = ${ownerId} and created_at >= ${sinceIso}
              group by bot_name, bot_category
              order by hits desc, last_seen_at desc
              limit 50
            `
          : sql`
              select
                bot_name,
                bot_category,
                count(*)::int as hits,
                max(created_at) as last_seen_at
              from public.crawler_events
              where owner_user_id = ${ownerId}
              group by bot_name, bot_category
              order by hits desc, last_seen_at desc
              limit 50
            `,
      isAdmin
        ? sinceIso
          ? sql`
              select
                coalesce(path, '/') as path,
                count(*)::int as hits,
                count(distinct bot_name)::int as bot_count
              from public.crawler_events
              where created_at >= ${sinceIso}
              group by coalesce(path, '/')
              order by hits desc
              limit 50
            `
          : sql`
              select
                coalesce(path, '/') as path,
                count(*)::int as hits,
                count(distinct bot_name)::int as bot_count
              from public.crawler_events
              group by coalesce(path, '/')
              order by hits desc
              limit 50
            `
        : sinceIso
          ? sql`
              select
                coalesce(path, '/') as path,
                count(*)::int as hits,
                count(distinct bot_name)::int as bot_count
              from public.crawler_events
              where owner_user_id = ${ownerId} and created_at >= ${sinceIso}
              group by coalesce(path, '/')
              order by hits desc
              limit 50
            `
          : sql`
              select
                coalesce(path, '/') as path,
                count(*)::int as hits,
                count(distinct bot_name)::int as bot_count
              from public.crawler_events
              where owner_user_id = ${ownerId}
              group by coalesce(path, '/')
              order by hits desc
              limit 50
            `,
      isAdmin
        ? sinceIso
          ? sql`
              select
                id, site, path, bot_name, bot_category, detection_reason,
                asn, country, region, city, created_at
              from public.crawler_events
              where created_at >= ${sinceIso}
              order by created_at desc
              limit 50
            `
          : sql`
              select
                id, site, path, bot_name, bot_category, detection_reason,
                asn, country, region, city, created_at
              from public.crawler_events
              order by created_at desc
              limit 50
            `
        : sinceIso
          ? sql`
              select
                id, site, path, bot_name, bot_category, detection_reason,
                asn, country, region, city, created_at
              from public.crawler_events
              where owner_user_id = ${ownerId} and created_at >= ${sinceIso}
              order by created_at desc
              limit 50
            `
          : sql`
              select
                id, site, path, bot_name, bot_category, detection_reason,
                asn, country, region, city, created_at
              from public.crawler_events
              where owner_user_id = ${ownerId}
              order by created_at desc
              limit 50
            `,
    ]);

    const s = (summaryRows[0] ?? {}) as {
      total_hits?: number;
      ai_crawler_hits?: number;
      search_engine_hits?: number;
      social_preview_hits?: number;
      unique_bots?: number;
      unique_paths?: number;
    };

    return NextResponse.json({
      range,
      summary: {
        totalHits: s.total_hits ?? 0,
        aiCrawlerHits: s.ai_crawler_hits ?? 0,
        searchEngineHits: s.search_engine_hits ?? 0,
        socialPreviewHits: s.social_preview_hits ?? 0,
        uniqueBots: s.unique_bots ?? 0,
        uniquePaths: s.unique_paths ?? 0,
      },
      byBot,
      byPath,
      recent,
    });
  } catch (err) {
    if (isMissingTableError(err)) {
      return NextResponse.json({
        range,
        migrationRequired: true,
        summary: EMPTY_SUMMARY,
        byBot: [],
        byPath: [],
        recent: [],
      });
    }
    console.error("Failed to load crawler stats:", err);
    return NextResponse.json(
      { error: "Failed to load crawler analytics" },
      { status: 500 }
    );
  }
}
