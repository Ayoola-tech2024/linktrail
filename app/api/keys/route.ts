import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateApiKey } from "@/lib/api-keys";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";

const CreateKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Key name is required")
    .max(60, "Key name must be 60 characters or fewer"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isValidUuid(session.userId)) {
    return NextResponse.json({
      keys: [],
      notice: "API keys require a standard UUID workspace account.",
    });
  }

  try {
    const sql = getDb();
    const keys = await sql`
      select id, name, key_prefix, last_used_at, created_at
      from public.api_keys
      where user_id = ${session.userId}
      order by created_at desc
    `;
    return NextResponse.json({ keys });
  } catch (err) {
    console.error("Failed to list API keys:", err);
    return NextResponse.json(
      { error: "Failed to load API keys" },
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
      { error: "API keys require a standard UUID workspace account." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = CreateKeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid key name" },
      { status: 400 }
    );
  }

  const { rawKey, keyHash, keyPrefix } = generateApiKey();

  try {
    const sql = getDb();
    const rows = await sql`
      insert into public.api_keys (user_id, name, key_hash, key_prefix)
      values (${session.userId}, ${parsed.data.name}, ${keyHash}, ${keyPrefix})
      returning id, name, key_prefix, last_used_at, created_at
    `;

    return NextResponse.json(
      { key: rows[0], rawKey },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to create API key:", err);
    return NextResponse.json(
      { error: "Failed to create API key" },
      { status: 500 }
    );
  }
}
