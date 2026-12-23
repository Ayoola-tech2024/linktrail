import { NextRequest, NextResponse } from "next/server";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getWorkspaceNotificationSettings } from "@/lib/notify";
import { getPlanDefinition } from "@/lib/plans";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { CreateLinkSchema } from "@/lib/types";

function isMissingColumnError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    String((err as { code?: unknown }).code) === "42703"
  );
}

async function ensureLinkColumns() {
  const sql = getDb();
  await sql`alter table public.links add column if not exists expires_at timestamptz`;
  await sql`alter table public.links add column if not exists max_clicks integer`;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getDb();
    const runSelect = async (withExtras: boolean) => {
      if (withExtras) {
        return session.role === "admin"
          ? sql`
              select
                l.id,
                l.slug,
                l.destination_url,
                l.source_tag,
                l.notify_on_click,
                l.expires_at,
                l.max_clicks,
                l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              group by l.id
              order by l.created_at desc
            `
          : sql`
              select
                l.id,
                l.slug,
                l.destination_url,
                l.source_tag,
                l.notify_on_click,
                l.expires_at,
                l.max_clicks,
                l.created_at,
                count(e.id) filter (where e.event_name = 'link_click' and e.is_bot = false)::int as click_count
              from public.links l
              left join public.events e on e.link_id = l.id
              where l.user_id = ${session.userId}
              group by l.id
              order by l.created_at desc
            `;
      }
      return session.role === "admin"
        ? sql`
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
          `
        : sql`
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
            where l.user_id = ${session.userId}
            group by l.id
            order by l.created_at desc
          `;
    };

    let links;
    try {
      links = await runSelect(true);
    } catch (err) {
      if (isMissingColumnError(err)) {
        links = await runSelect(false);
      } else {
        throw err;
      }
    }

    return NextResponse.json({ links });
  } catch (err) {
    console.error("Failed to list links:", err);
    return NextResponse.json(
      { error: "Failed to load links" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`links-create:${ip}:${session.userId}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many link creations. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = CreateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const {
    slug,
    destination_url,
    source_tag,
    notify_on_click,
    expires_at,
    max_clicks,
  } = parsed.data;
  const ownerId = session.role === "admin" ? null : session.userId;

  try {
    const sql = getDb();

    // Enforce plan link cap for non-admin workspaces
    if (session.role !== "admin" && isValidUuid(session.userId)) {
      const settings = await getWorkspaceNotificationSettings(session.userId);
      const plan = getPlanDefinition(settings?.plan);
      if (plan.maxLinks !== null) {
        const countRows = await sql`
          select count(*)::int as cnt from public.links
          where user_id = ${session.userId}
        `;
        const currentCount = Number((countRows[0] as { cnt?: number })?.cnt ?? 0);
        if (currentCount >= plan.maxLinks) {
          return NextResponse.json(
            {
              error: `You've reached the ${plan.name} limit of ${plan.maxLinks} Smart Links. Upgrade to Creator ($5 / ₦5,000 mo) for unlimited links.`,
              upgrade_required: true,
              plan: plan.id,
              limit: plan.maxLinks,
            },
            { status: 403 }
          );
        }
      }
    }

    const doInsert = () => sql`
      insert into public.links (slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, user_id)
      values (${slug}, ${destination_url}, ${source_tag}, ${notify_on_click}, ${expires_at ?? null}, ${max_clicks ?? null}, ${ownerId})
      returning id, slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, created_at
    `;

    let rows;
    try {
      rows = await doInsert();
    } catch (err) {
      if (isMissingColumnError(err)) {
        await ensureLinkColumns();
        rows = await doInsert();
      } else {
        throw err;
      }
    }

    return NextResponse.json(
      { link: { ...rows[0], click_count: 0 } },
      { status: 201 }
    );
  } catch (err: unknown) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: `Slug "/r/${slug}" is already taken.` },
        { status: 409 }
      );
    }
    console.error("Failed to create link:", err);
    return NextResponse.json(
      { error: "Failed to create link" },
      { status: 500 }
    );
  }
}
