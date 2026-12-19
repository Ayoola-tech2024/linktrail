import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string | null | undefined): boolean {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export const SESSION_COOKIE_NAME = "lt_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
  exp: number;
}

function getSigningSecret(): string | null {
  const secret =
    process.env.AUTH_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim();
  return secret && secret.length > 0 ? secret : null;
}

function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password && password.length > 0 ? password : null;
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a candidate admin password against ADMIN_PASSWORD in constant time.
 */
export function verifyAdminPassword(candidate: string): {
  ok: boolean;
  configured: boolean;
} {
  const expected = getAdminPassword();
  if (!expected) {
    return { ok: false, configured: false };
  }
  return {
    ok: constantTimeEqual(candidate, expected),
    configured: true,
  };
}

/**
 * Creates a signed, expiring session token for any authenticated user or admin.
 */
export function createUserSessionToken(user: {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
}): string | null {
  const secret = getSigningSecret();
  if (!secret) {
    return null;
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload: AuthSession = { ...user, exp };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

/**
 * Creates a signed session token for the super-admin login.
 */
export function createSessionToken(): string | null {
  return createUserSessionToken({
    userId: "superadmin",
    email: "admin@linktrail.damisile.name.ng",
    name: "Admin",
    role: "admin",
  });
}

/**
 * Parses and verifies a signed session token. Returns null if invalid or expired.
 */
export function parseSessionToken(
  token: string | undefined
): AuthSession | null {
  if (!token) {
    return null;
  }
  const secret = getSigningSecret();
  if (!secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) {
    return null;
  }

  const expectedSig = signPayload(payloadB64, secret);
  if (!constantTimeEqual(sig, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<AuthSession>;
    if (
      typeof decoded.exp !== "number" ||
      decoded.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return {
      userId: decoded.userId || "superadmin",
      email: decoded.email || "admin@linktrail.damisile.name.ng",
      name: decoded.name || "Admin",
      role: decoded.role === "admin" ? "admin" : "user",
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined): boolean {
  return parseSessionToken(token) !== null;
}

/**
 * Returns the authenticated user (Neon Auth) or super-admin session, or null.
 */
export async function getSession(): Promise<AuthSession | null> {
  try {
    const { auth } = await import("@/lib/auth/server");
    const { data } = await auth.getSession();
    if (data?.user) {
      return {
        userId: data.user.id,
        email: data.user.email,
        name: data.user.name || data.user.email,
        role: "user",
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
      };
    }
  } catch {
    // Fall back to super-admin session cookie when Neon Auth is not configured
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return parseSessionToken(token);
}

/**
 * Returns the authenticated session only if the user has the `admin` role.
 */
export async function requireAdmin(): Promise<AuthSession | null> {
  const session = await getSession();
  return session?.role === "admin" ? session : null;
}

/**
 * Returns the authenticated user or admin session, or null.
 */
export async function requireUser(): Promise<AuthSession | null> {
  return getSession();
}

/**
 * Checks whether the current Next.js request has an authenticated admin session.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  return (await requireAdmin()) !== null;
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
