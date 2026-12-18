import { z } from "zod";

/**
 * Standard LinkTrail telemetry event names.
 * Custom event names (e.g. "download_cv", "contact_click") are also permitted.
 */
export const CORE_EVENT_NAMES = [
  "link_click",
  "pageview",
  "scroll_25",
  "scroll_50",
  "scroll_75",
  "scroll_100",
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
 */
export const SlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(64, "Slug must be 64 characters or fewer")
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/,
    "Slug may only contain letters, numbers, hyphens, and underscores"
  );

export const CreateLinkSchema = z.object({
  slug: SlugSchema,
  destination_url: HttpUrlSchema,
  source_tag: z
    .string()
    .trim()
    .min(1, "Source tag is required")
    .max(64, "Source tag must be 64 characters or fewer"),
  notify_on_click: z.boolean().optional().default(false),
});

export const UpdateLinkSchema = z
  .object({
    slug: SlugSchema.optional(),
    destination_url: HttpUrlSchema.optional(),
    source_tag: z.string().trim().min(1).max(64).optional(),
    notify_on_click: z.boolean().optional(),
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
  event_name: EventName;
  site: string | null;
  path: string | null;
  properties: Record<string, unknown>;
  country: string | null;
  city: string | null;
  device: string | null;
  is_bot: boolean;
  created_at: string;
};

/**
 * Supabase Database type definition for typed queries.
 */
export type Database = {
  public: {
    Tables: {
      links: {
        Row: LinkRecord;
        Insert: {
          id?: string;
          slug: string;
          destination_url: string;
          source_tag: string;
          notify_on_click?: boolean;
          created_at?: string;
          user_id?: string | null;
        };
        Update: {
          id?: string;
          slug?: string;
          destination_url?: string;
          source_tag?: string;
          notify_on_click?: boolean;
          created_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      events: {
        Row: EventRecord;
        Insert: {
          id?: string;
          session_id: string;
          link_id?: string | null;
          event_name: string;
          site?: string | null;
          path?: string | null;
          properties?: Record<string, unknown>;
          country?: string | null;
          city?: string | null;
          device?: string | null;
          is_bot?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          link_id?: string | null;
          event_name?: string;
          site?: string | null;
          path?: string | null;
          properties?: Record<string, unknown>;
          country?: string | null;
          city?: string | null;
          device?: string | null;
          is_bot?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "events_link_id_fkey";
            columns: ["link_id"];
            isOneToOne: false;
            referencedRelation: "links";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
