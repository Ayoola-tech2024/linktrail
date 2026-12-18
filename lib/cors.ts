import { NextRequest } from "next/server";
import { getAllowedOrigins } from "@/lib/env";

/**
 * Checks whether an incoming request Origin is permitted by ALLOWED_ORIGINS
 * or matches the current request's own Host.
 */
export function isOriginAllowed(
  origin: string | null,
  request: NextRequest
): boolean {
  if (!origin) {
    // Same-origin or non-browser beacon without Origin header
    return true;
  }

  const allowed = getAllowedOrigins();
  if (allowed.includes("*")) {
    return true;
  }

  if (allowed.includes(origin)) {
    return true;
  }

  // Always allow same-host origin
  const host = request.headers.get("host");
  if (host) {
    try {
      const parsed = new URL(origin);
      if (parsed.host === host) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Builds CORS headers for /api/event responses.
 */
export function buildCorsHeaders(origin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}
