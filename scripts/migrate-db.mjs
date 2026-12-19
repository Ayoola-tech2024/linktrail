#!/usr/bin/env node
/**
 * Idempotent PostgreSQL schema migration runner for LinkTrail.
 * Reads DATABASE_URL from process.env or .env.local WITHOUT printing any secret.
 *
 * Usage:
 *   node scripts/migrate-db.mjs
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

function loadEnvDatabaseUrl() {
  if (process.env.DATABASE_URL?.trim()) {
    return process.env.DATABASE_URL.trim();
  }

  const envPath = resolve(repoRoot, ".env.local");
  if (!existsSync(envPath)) {
    return "";
  }

  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^DATABASE_URL\s*=\s*(.+)$/);
    if (!match) continue;
    let value = match[1].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return "";
}

function splitSqlStatements(sqlText) {
  const statements = [];
  let current = "";
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sqlText.length; i++) {
    const ch = sqlText[i];
    const next = sqlText[i + 1];

    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false;
        current += ch;
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote) {
      if (ch === "-" && next === "-") {
        inLineComment = true;
        i++;
        continue;
      }
      if (ch === "/" && next === "*") {
        inBlockComment = true;
        i++;
        continue;
      }
    }

    if (ch === "'" && !inDoubleQuote) {
      current += ch;
      if (inSingleQuote && next === "'") {
        current += next;
        i++;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (ch === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
      current += ch;
      continue;
    }

    if (ch === ";" && !inSingleQuote && !inDoubleQuote) {
      const stmt = current.trim();
      if (stmt.length > 0) {
        statements.push(stmt);
      }
      current = "";
      continue;
    }

    current += ch;
  }

  const tail = current.trim();
  if (tail.length > 0) {
    statements.push(tail);
  }
  return statements;
}

async function main() {
  const databaseUrl = loadEnvDatabaseUrl();
  if (
    !databaseUrl ||
    (!databaseUrl.startsWith("postgres://") &&
      !databaseUrl.startsWith("postgresql://"))
  ) {
    console.error("ERROR: DATABASE_URL is missing or invalid.");
    process.exit(1);
  }

  const schemaPath = resolve(repoRoot, "db", "schema.sql");
  if (!existsSync(schemaPath)) {
    console.error("ERROR: db/schema.sql not found.");
    process.exit(1);
  }

  const schemaSql = readFileSync(schemaPath, "utf8");
  const statements = splitSqlStatements(schemaSql);
  const sql = neon(databaseUrl);

  console.log(`Running ${statements.length} idempotent SQL statements from db/schema.sql...`);
  let executed = 0;

  for (const statement of statements) {
    try {
      await sql.query(statement);
      executed++;
    } catch (err) {
      const preview = statement.split("\n")[0].slice(0, 80);
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Migration failed at statement ${executed + 1} (${preview}...): ${message}`);
      process.exit(1);
    }
  }

  console.log(`Done. Successfully applied ${executed}/${statements.length} statements.`);
}

main();
