import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  createUserSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  verifyAdminPassword,
  verifyPasswordHash,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const LoginSchema = z.object({
  email: z.string().trim().email().optional(),
  password: z.string().min(1, "Password is required").max(256),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials" },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  // 1. User login with email + password
  if (email) {
    try {
      const sql = getDb();
      const rows = (await sql`
        select id, email, name, password_hash, role
        from public.users
        where email = ${email.toLowerCase()}
        limit 1
      `) as {
        id: string;
        email: string;
        name: string;
        password_hash: string;
        role: "user" | "admin";
      }[];

      const user = rows[0];
      if (!user || !verifyPasswordHash(password, user.password_hash)) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }

      const token = createUserSessionToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      if (!token) {
        return NextResponse.json(
          { error: "Unable to create session" },
          { status: 500 }
        );
      }

      const response = NextResponse.json({ ok: true });
      response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
      return response;
    } catch (err) {
      console.error("User login error:", err);
      return NextResponse.json(
        { error: "Login failed" },
        { status: 500 }
      );
    }
  }

  // 2. Super-admin login with ADMIN_PASSWORD
  const check = verifyAdminPassword(password);
  if (!check.configured) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not configured on the server." },
      { status: 503 }
    );
  }

  if (!check.ok) {
    return NextResponse.json(
      { error: "Incorrect password" },
      { status: 401 }
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Unable to create session" },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
  return response;
}
