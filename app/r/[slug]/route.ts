import { after, NextRequest, NextResponse } from "next/server";
import { isBotUserAgent, parseDevice } from "@/lib/bot";
import { dispatchAlert } from "@/lib/notify";
import { buildRedirectUrl, decodeEdgeHeader } from "@/lib/redirect";
import { getSupabaseAdmin } from "@/lib/supabase";
import { SlugSchema } from "@/lib/types";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const parsedSlug = SlugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    return NextResponse.json({ error: "Invalid link slug" }, { status: 404 });
  }

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (err) {
    console.error("Supabase configuration error in /r/[slug]:", err);
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503 }
    );
  }

  const { data: link, error } = await supabase
    .from("links")
    .select("id, slug, destination_url, source_tag, notify_on_click")
    .eq("slug", parsedSlug.data)
    .maybeSingle();

  if (error) {
    console.error("Database lookup error in /r/[slug]:", error);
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
      const { error: insertError } = await supabase.from("events").insert({
        session_id: sessionId,
        link_id: link.id,
        event_name: "link_click",
        site,
        path: `/r/${link.slug}`,
        properties: {
          source_tag: link.source_tag,
          destination_url: link.destination_url,
          ...(referer ? { referer } : {}),
        },
        country,
        city,
        device,
        is_bot: isBot,
      });

      if (insertError) {
        console.error("Failed to persist link_click event:", insertError);
      }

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
