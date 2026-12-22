import { NextRequest, NextResponse } from "next/server";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";

type RangeKey = "24h" | "7d" | "30d" | "all";
type FormatKey = "csv" | "json";

const RANGE_HOURS: Record<Exclude<RangeKey, "all">, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
};

function parseRange(raw: string | null): RangeKey {
  if (raw === "24h" || raw === "7d" || raw === "30d" || raw === "all") {
    return raw;
  }
  return "30d";
}

function parseFormat(raw: string | null): FormatKey {
  return raw === "json" ? "json" : "csv";
}

function getSinceIso(range: RangeKey): string | null {
  if (range === "all") return null;
  return new Date(Date.now() - RANGE_HOURS[range] * 60 * 60 * 1000).toISOString();
}

const CSV_FORMULA_PREFIX = /^[=+\-@\t\r]/;

function escapeCsvField(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (CSV_FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const CSV_COLUMNS = [
  "id",
  "created_at",
  "session_id",
  "event_name",
  "site",
  "path",
  "link_slug",
  "link_source",
  "referrer_host",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "ref_param",
  "country",
  "region",
  "city",
  "device",
  "human_score",
  "is_bot",
] as const;

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = parseRange(request.nextUrl.searchParams.get("range"));
  const format = parseFormat(request.nextUrl.searchParams.get("format"));
  const sinceIso = getSinceIso(range);
  const isAdmin = session.role === "admin";
  const ownerId = !isAdmin && isValidUuid(session.userId) ? session.userId : null;

  if (!isAdmin && !ownerId) {
    if (format === "json") {
      return new NextResponse(JSON.stringify({ range, count: 0, events: [] }, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": 'attachment; filename="truetraffic-events.json"',
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    return new NextResponse(`${CSV_COLUMNS.join(",")}\n`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="truetraffic-events.csv"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  try {
    const sql = getDb();
    const rows = (await (isAdmin
      ? sinceIso
        ? sql`
            select
              e.id, e.created_at, e.session_id, e.event_name, e.site, e.path,
              l.slug as link_slug, l.source_tag as link_source,
              e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param,
              e.country, e.region, e.city, e.device, e.human_score, e.is_bot
            from public.events e
            left join public.links l on l.id = e.link_id
            where e.created_at >= ${sinceIso}
            order by e.created_at desc
            limit 5000
          `
        : sql`
            select
              e.id, e.created_at, e.session_id, e.event_name, e.site, e.path,
              l.slug as link_slug, l.source_tag as link_source,
              e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param,
              e.country, e.region, e.city, e.device, e.human_score, e.is_bot
            from public.events e
            left join public.links l on l.id = e.link_id
            order by e.created_at desc
            limit 5000
          `
      : sinceIso
        ? sql`
            select
              e.id, e.created_at, e.session_id, e.event_name, e.site, e.path,
              l.slug as link_slug, l.source_tag as link_source,
              e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param,
              e.country, e.region, e.city, e.device, e.human_score, e.is_bot
            from public.events e
            left join public.links l on l.id = e.link_id
            where (e.owner_user_id = ${ownerId} or l.user_id = ${ownerId})
              and e.created_at >= ${sinceIso}
            order by e.created_at desc
            limit 5000
          `
        : sql`
            select
              e.id, e.created_at, e.session_id, e.event_name, e.site, e.path,
              l.slug as link_slug, l.source_tag as link_source,
              e.referrer_host, e.utm_source, e.utm_medium, e.utm_campaign, e.ref_param,
              e.country, e.region, e.city, e.device, e.human_score, e.is_bot
            from public.events e
            left join public.links l on l.id = e.link_id
            where e.owner_user_id = ${ownerId} or l.user_id = ${ownerId}
            order by e.created_at desc
            limit 5000
          `)) as Record<string, unknown>[];

    if (format === "json") {
      return new NextResponse(
        JSON.stringify({ range, count: rows.length, events: rows }, null, 2),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": 'attachment; filename="truetraffic-events.json"',
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    const header = CSV_COLUMNS.join(",");
    const lines = rows.map((row) =>
      CSV_COLUMNS.map((col) => escapeCsvField(row[col])).join(",")
    );
    const csv = `${[header, ...lines].join("\n")}\n`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="truetraffic-events.csv"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Failed to export events:", err);
    return NextResponse.json(
      { error: "Failed to export events" },
      { status: 500 }
    );
  }
}
