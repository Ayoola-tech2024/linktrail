import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createUserSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(64),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(256),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`signup:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const name = parsed.data.name;
  const email = parsed.data.email.toLowerCase();
  const passwordHash = hashPassword(parsed.data.password);

  try {
    const sql = getDb();
    const rows = (await sql`
      insert into public.users (email, name, password_hash, role)
      values (${email}, ${name}, ${passwordHash}, ${"user"})
      returning id, email, name, role
    `) as { id: string; email: string; name: string; role: "user" | "admin" }[];

    const user = rows[0];
    const token = createUserSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    if (!token) {
      return NextResponse.json(
        { error: "Server signing secret is not configured." },
        { status: 503 }
      );
    }

    const response = NextResponse.json({ ok: true, user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch (err: unknown) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
