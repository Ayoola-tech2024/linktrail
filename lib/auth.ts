import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "lt_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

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
 * Creates a signed, expiring session token for the admin cookie.
 */
export function createSessionToken(): string | null {
  const secret = getAdminPassword();
  if (!secret) {
    return null;
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payloadB64 = Buffer.from(JSON.stringify({ exp }), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

/**
 * Verifies a signed session token's HMAC signature and expiration.
 */
export function verifySessionToken(token: string | undefined): boolean {
  if (!token) {
    return false;
  }
  const secret = getAdminPassword();
  if (!secret) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) {
    return false;
  }

  const expectedSig = signPayload(payloadB64, secret);
  if (!constantTimeEqual(sig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { exp?: number };
    if (typeof decoded.exp !== "number") {
      return false;
    }
    return decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

/**
 * Checks whether the current Next.js request has a valid admin session cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
