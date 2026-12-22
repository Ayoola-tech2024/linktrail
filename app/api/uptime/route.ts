import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getWorkspaceNotificationSettings } from "@/lib/notify";
import { getPlanDefinition } from "@/lib/plans";

const CreateMonitorSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  url: z
    .string()
    .trim()
    .url("Enter a valid http:// or https:// URL")
    .refine(
      (u) => u.startsWith("https://") || u.startsWith("http://"),
      "URL must start with http:// or https://"
    ),
});

function isMissingTableError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    String((err as { code?: unknown }).code) === "42P01"
  );
}

async function ensureUptimeTable() {
  const sql = getDb();
  await sql`
    create table if not exists public.uptime_monitors (
      id uuid primary key default gen_random_uuid(),
      owner_user_id uuid not null,
      name text not null,
      url text not null,
      last_status int,
      last_latency_ms int,
      is_up boolean,
      last_checked_at timestamptz,
      created_at timestamptz not null default now()
    )
  `;
}

async function probeUrl(targetUrl: string): Promise<{
  status: number;
  latencyMs: number;
  isUp: boolean;
}> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "TrueTraffic-Uptime/1.0" },
    });
    const latencyMs = Date.now() - started;
    return { status: res.status, latencyMs, isUp: res.status < 500 };
  } catch {
    return { status: 0, latencyMs: Date.now() - started, isUp: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isValidUuid(session.userId)) {
    return NextResponse.json({ monitors: [] });
  }

  try {
    const sql = getDb();
    const rows = await sql`
      select id, name, url, last_status, last_latency_ms, is_up, last_checked_at, created_at
      from public.uptime_monitors
      where owner_user_id = ${session.userId}::uuid
      order by created_at desc
    `;
    return NextResponse.json({ monitors: rows });
  } catch (err) {
    if (isMissingTableError(err)) {
      return NextResponse.json({ monitors: [] });
    }
    return NextResponse.json(
      { error: "Failed to load uptime monitors" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isValidUuid(session.userId)) {
    return NextResponse.json(
      { error: "Uptime monitors require a standard workspace account." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Optional: re-check an existing monitor by id
  if (
    typeof body === "object" &&
    body !== null &&
    "check_id" in body &&
    typeof (body as { check_id?: unknown }).check_id === "string"
  ) {
    const checkId = (body as { check_id: string }).check_id;
    if (!isValidUuid(checkId)) {
      return NextResponse.json({ error: "Invalid monitor ID" }, { status: 400 });
    }
    const sql = getDb();
    const existing = await sql`
      select id, url from public.uptime_monitors
      where id = ${checkId}::uuid and owner_user_id = ${session.userId}::uuid
      limit 1
    `;
    const row = existing[0] as { id: string; url: string } | undefined;
    if (!row) {
      return NextResponse.json({ error: "Monitor not found" }, { status: 404 });
    }
    const result = await probeUrl(row.url);
    const updated = await sql`
      update public.uptime_monitors
      set last_status = ${result.status},
          last_latency_ms = ${result.latencyMs},
          is_up = ${result.isUp},
          last_checked_at = now()
      where id = ${row.id}::uuid
      returning id, name, url, last_status, last_latency_ms, is_up, last_checked_at, created_at
    `;
    return NextResponse.json({ monitor: updated[0] });
  }

  const parsed = CreateMonitorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid monitor" },
      { status: 400 }
    );
  }

  await ensureUptimeTable();
  const sql = getDb();
  const settings = await getWorkspaceNotificationSettings(session.userId);
  const plan = getPlanDefinition(settings?.plan);
  const countRows = await sql`
    select count(*)::int as cnt from public.uptime_monitors
    where owner_user_id = ${session.userId}::uuid
  `;
  const count = Number((countRows[0] as { cnt?: number })?.cnt ?? 0);
  if (count >= plan.maxUptimeMonitors) {
    return NextResponse.json(
      {
        error: `${plan.name} includes up to ${plan.maxUptimeMonitors} uptime monitor(s). Upgrade to Pro for more.`,
      },
      { status: 403 }
    );
  }

  const result = await probeUrl(parsed.data.url);
  const inserted = await sql`
    insert into public.uptime_monitors (
      owner_user_id, name, url, last_status, last_latency_ms, is_up, last_checked_at
    )
    values (
      ${session.userId}::uuid,
      ${parsed.data.name},
      ${parsed.data.url},
      ${result.status},
      ${result.latencyMs},
      ${result.isUp},
      now()
    )
    returning id, name, url, last_status, last_latency_ms, is_up, last_checked_at, created_at
  `;

  return NextResponse.json({ monitor: inserted[0] }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !isValidUuid(id) || !isValidUuid(session.userId)) {
    return NextResponse.json({ error: "Invalid monitor ID" }, { status: 400 });
  }

  const sql = getDb();
  await sql`
    delete from public.uptime_monitors
    where id = ${id}::uuid and owner_user_id = ${session.userId}::uuid
  `;
  return NextResponse.json({ ok: true });
}
