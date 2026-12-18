import { z } from "zod";

const ServerEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
      { message: "DATABASE_URL must be a valid PostgreSQL connection string" }
    ),
  ADMIN_PASSWORD: z.string().min(1, "ADMIN_PASSWORD is required"),
  TELEGRAM_BOT_TOKEN: z.string().optional().default(""),
  TELEGRAM_CHAT_ID: z.string().optional().default(""),
  DISCORD_WEBHOOK_URL: z.string().optional().default(""),
  ALLOWED_ORIGINS: z
    .string()
    .optional()
    .default("http://localhost:3000,https://linktrail.damisile.name.ng"),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and returns server-side environment variables.
 * Throws a descriptive error if required variables are missing or invalid.
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = ServerEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID,
    DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid server environment configuration:\n${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/**
 * Returns the Neon DATABASE_URL for database-only routes that don't require
 * ADMIN_PASSWORD (e.g. /r/[slug] and /api/event).
 */
export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (
    !url ||
    (!url.startsWith("postgres://") && !url.startsWith("postgresql://"))
  ) {
    throw new Error(
      "DATABASE_URL is missing or must be a valid PostgreSQL connection string"
    );
  }
  return url;
}

/**
 * Parses ALLOWED_ORIGINS into a normalized list of origin strings.
 * Defaults to ["*"] so multi-user embeds (Shopify, portfolios, stores) work
 * out of the box. Set ALLOWED_ORIGINS explicitly to restrict origins.
 */
export function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (!raw) {
    return ["*"];
  }
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}
