import { createHash, randomBytes } from "crypto";
import { after, NextRequest } from "next/server";
import { getDb } from "@/lib/db";

const API_KEY_PREFIX = "lt_live_";

export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

/**
 * Generates a new personal LinkTrail API key.
 * Only `keyHash` and `keyPrefix` are stored in the database; `rawKey` is returned once.
 */
export function generateApiKey(): {
  rawKey: string;
  keyHash: string;
  keyPrefix: string;
} {
  const tokenPart = randomBytes(24).toString("hex");
  const rawKey = `${API_KEY_PREFIX}${tokenPart}`;
  const keyHash = hashApiKey(rawKey);
  const keyPrefix = `${rawKey.slice(0, 14)}...`;
  return { rawKey, keyHash, keyPrefix };
}

export interface ApiKeyAuth {
  keyId: string;
  userId: string;
}

/**
 * Authenticates an incoming MCP / API request via `Authorization: Bearer lt_live_...`.
 */
export async function authenticateApiKey(
  request: NextRequest
): Promise<ApiKeyAuth | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const rawKey = authHeader.slice("Bearer ".length).trim();
  if (!rawKey.startsWith(API_KEY_PREFIX) || rawKey.length < 24) {
    return null;
  }

  const keyHash = hashApiKey(rawKey);

  try {
    const sql = getDb();
    const rows = (await sql`
      select id, user_id
      from public.api_keys
      where key_hash = ${keyHash}
      limit 1
    `) as { id: string; user_id: string }[];

    const match = rows[0];
    if (!match) {
      return null;
    }

    const updateLastUsed = () =>
      sql`
        update public.api_keys
        set last_used_at = now()
        where id = ${match.id}
      `.catch(() => {});

    try {
      after(updateLastUsed);
    } catch {
      void updateLastUsed();
    }

    return { keyId: match.id, userId: match.user_id };
  } catch (err) {
    console.error("API key authentication error:", err);
    return null;
  }
}
