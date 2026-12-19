import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    const sql = getDb();
    await sql`select 1 as ok`;
    return NextResponse.json(
      { ok: true, status: "healthy", timestamp },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, status: "degraded", timestamp },
      { status: 503 }
    );
  }
}
