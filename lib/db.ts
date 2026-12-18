import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getDatabaseUrl } from "./env";

let cachedSql: NeonQueryFunction<false, false> | null = null;

/**
 * Returns a singleton Neon serverless SQL query function.
 * Server-side only — never import this module in Client Components.
 */
export function getDb(): NeonQueryFunction<false, false> {
  if (cachedSql) {
    return cachedSql;
  }

  const databaseUrl = getDatabaseUrl();
  cachedSql = neon(databaseUrl);
  return cachedSql;
}
