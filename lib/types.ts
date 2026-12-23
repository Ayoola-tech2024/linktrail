import { z } from "zod";

/**
 * Standard LinkTrail telemetry event names.
 * Custom event names (e.g. "download_cv", "contact_click") are also permitted.
 */
export const CORE_EVENT_NAMES = [
  "link_click",
  "pageview",
  "human_verified",
  "scroll_25",
  "scroll_50",
  "scroll_75",
  "scroll_100",
  "dwell",
  "outbound_click",
  "custom",
] as const;

export type CoreEventName = (typeof CORE_EVENT_NAMES)[number];
export type EventName = CoreEventName | (string & {});

/**
 * Validates that a URL uses strictly http: or https: protocol.
 */
export const HttpUrlSchema = z
  .string()
  .trim()
  .url("Destination must be a valid URL")
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Destination URL must use http:// or https://" }
  );

/**
 * Slug format for vanity smart links (e.g., "gh", "li", "cv-trinity").
 * Normalized to lowercase so links are case-insensitive and canonical.
 */
export const SlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(64, "Slug must be 64 characters or fewer")
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/,
    "Slug may only contain letters, numbers, hyphens, and underscores"
  )
  .transform((s) => s.toLowerCase());

const OptionalExpirySchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val || typeof val !== "string" || val.trim() === "") return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? "__INVALID__" : d.toISOString();
  })
  .refine((val) => val !== "__INVALID__", {
    message: "Expiry must be a valid date/time",
  });

const OptionalMaxClicksSchema = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "string" ? Number(val) : val;
    if (!Number.isInteger(num) || num < 1 || num > 10_000_000) {
      return "__INVALID__" as unknown as number;
    }
    return num;
  })
  .refine((val) => val !== ("__INVALID__" as unknown as number), {
    message: "Max clicks must be a whole number between 1 and 10,000,000",
  });

export const CreateLinkSchema = z.object({
  slug: SlugSchema,
  destination_url: HttpUrlSchema,
  source_tag: z
    .string()
    .trim()
    .min(1, "Source tag is required")
    .max(64, "Source tag must be 64 characters or fewer"),
  notify_on_click: z.boolean().optional().default(false),
  expires_at: OptionalExpirySchema.optional(),
  max_clicks: OptionalMaxClicksSchema.optional(),
});

export const UpdateLinkSchema = z
  .object({
    slug: SlugSchema.optional(),
    destination_url: HttpUrlSchema.optional(),
    source_tag: z.string().trim().min(1).max(64).optional(),
    notify_on_click: z.boolean().optional(),
    expires_at: OptionalExpirySchema.optional(),
    max_clicks: OptionalMaxClicksSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type CreateLinkInput = z.infer<typeof CreateLinkSchema>;
export type UpdateLinkInput = z.infer<typeof UpdateLinkSchema>;

export const EventPropertiesSchema = z
  .record(z.string(), z.unknown())
  .optional()
  .default({});

export const EventIngestSchema = z.object({
  session_id: z
    .string()
    .trim()
    .min(8, "Invalid session_id")
    .max(128, "session_id too long"),
  event_name: z
    .string()
    .trim()
    .min(1, "event_name is required")
    .max(64, "event_name too long"),
  owner_id: z.string().uuid().optional().nullable(),
  site: z.string().trim().max(255).optional().nullable(),
  path: z.string().trim().max(1024).optional().nullable(),
  referrer: z.string().trim().max(1024).optional().nullable(),
  utm_source: z.string().trim().max(128).optional().nullable(),
  utm_medium: z.string().trim().max(128).optional().nullable(),
  utm_campaign: z.string().trim().max(128).optional().nullable(),
  utm_term: z.string().trim().max(128).optional().nullable(),
  utm_content: z.string().trim().max(128).optional().nullable(),
  ref_param: z.string().trim().max(128).optional().nullable(),
  webdriver: z.boolean().optional(),
  screen: z.string().trim().max(64).optional().nullable(),
  language: z.string().trim().max(64).optional().nullable(),
  timezone: z.string().trim().max(64).optional().nullable(),
  properties: EventPropertiesSchema,
});

export type EventIngestInput = z.infer<typeof EventIngestSchema>;

/**
 * Database row type for `public.links`.
 */
export type LinkRecord = {
  id: string;
  slug: string;
  destination_url: string;
  source_tag: string;
  notify_on_click: boolean;
  expires_at?: string | null;
  max_clicks?: number | null;
  created_at: string;
  user_id: string | null;
};

/**
 * Database row type for `public.events`.
 */
export type EventRecord = {
  id: string;
  session_id: string;
  link_id: string | null;
  owner_user_id?: string | null;
  event_name: EventName;
  site: string | null;
  path: string | null;
  properties: Record<string, unknown>;
  country: string | null;
  region?: string | null;
  city: string | null;
  device: string | null;
  is_bot: boolean;
  referrer?: string | null;
  referrer_host?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  ref_param?: string | null;
  asn?: string | null;
  user_agent?: string | null;
  bot_name?: string | null;
  bot_category?: string | null;
  human_score?: number | null;
  created_at: string;
};
