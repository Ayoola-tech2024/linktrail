import { after, NextRequest, NextResponse } from "next/server";
import { isBotUserAgent, parseDevice } from "@/lib/bot";
import { getDb } from "@/lib/db";
import { dispatchAlert } from "@/lib/notify";
import { buildRedirectUrl, decodeEdgeHeader } from "@/lib/redirect";
import { SlugSchema, type LinkRecord } from "@/lib/types";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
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
  const isBot = isBotUserAgent(userAgent);
  const device = parseDevice(userAgent);
  const country = request.headers.get("x-vercel-ip-country");
  const city = decodeEdgeHeader(request.headers.get("x-vercel-ip-city"));
  const site = request.headers.get("host");
  const referer = request.headers.get("referer");

  after(async () => {
    try {
      const properties = JSON.stringify({
        source_tag: link.source_tag,
        destination_url: link.destination_url,
        ...(referer ? { referer } : {}),
      });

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
          ${isBot}
        )
      `;

      await dispatchAlert({
        eventName: "link_click",
        slug: link.slug,
        sourceTag: link.source_tag,
        site,
        path: `/r/${link.slug}`,
        country,
        city,
        device,
        sessionId,
        isBot,
        notifyOnClick: link.notify_on_click,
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
