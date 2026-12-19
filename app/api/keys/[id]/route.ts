import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";

const UuidSchema = z.string().uuid();

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  if (!UuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid key ID" }, { status: 400 });
  }

  try {
    const sql = getDb();
    const deleted = await sql`
      delete from public.api_keys
      where id = ${id} and user_id = ${session.userId}
      returning id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "API key not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to revoke API key:", err);
    return NextResponse.json(
      { error: "Failed to revoke API key" },
      { status: 500 }
    );
  }
}
