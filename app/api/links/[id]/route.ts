import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { UpdateLinkSchema } from "@/lib/types";

const UuidSchema = z.string().uuid();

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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid link ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = UpdateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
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

  try {
    const sql = getDb();
    let existing;
    try {
      existing = await sql`
        select id, slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, user_id
        from public.links
        where id = ${id}
        limit 1
      `;
    } catch (err) {
      if (isMissingColumnError(err)) {
        await ensureLinkColumns();
        existing = await sql`
          select id, slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, user_id
          from public.links
          where id = ${id}
          limit 1
        `;
      } else {
        throw err;
      }
    }

    if (existing.length === 0) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    const current = existing[0];
    if (session.role !== "admin" && current.user_id !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const nextSlug = slug ?? current.slug;
    const nextDestination = destination_url ?? current.destination_url;
    const nextSource = source_tag ?? current.source_tag;
    const nextNotify = notify_on_click ?? current.notify_on_click;
    const nextExpiresAt =
      expires_at !== undefined ? expires_at : current.expires_at ?? null;
    const nextMaxClicks =
      max_clicks !== undefined ? max_clicks : current.max_clicks ?? null;

    const updated = await sql`
      update public.links
      set
        slug = ${nextSlug},
        destination_url = ${nextDestination},
        source_tag = ${nextSource},
        notify_on_click = ${nextNotify},
        expires_at = ${nextExpiresAt},
        max_clicks = ${nextMaxClicks}
      where id = ${id}
      returning id, slug, destination_url, source_tag, notify_on_click, expires_at, max_clicks, created_at
    `;

    return NextResponse.json({ link: updated[0] });
  } catch (err: unknown) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "That slug is already in use." },
        { status: 409 }
      );
    }
    console.error("Failed to update link:", err);
    return NextResponse.json(
      { error: "Failed to update link" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid link ID" }, { status: 400 });
  }

  try {
    const sql = getDb();
    const existing = await sql`
      select id, user_id
      from public.links
      where id = ${id}
      limit 1
    `;

    if (existing.length === 0) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    if (session.role !== "admin" && existing[0].user_id !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await sql`delete from public.links where id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete link:", err);
    return NextResponse.json(
      { error: "Failed to delete link" },
      { status: 500 }
    );
  }
}
