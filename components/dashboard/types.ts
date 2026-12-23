export type DashboardTab =
  | "overview"
  | "links"
  | "visitors"
  | "crawlers"
  | "setup"
  | "settings";

export type RangeKey = "24h" | "7d" | "30d" | "all";

export const RANGE_OPTIONS: { id: RangeKey; label: string }[] = [
  { id: "24h", label: "24h" },
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "all", label: "All" },
];

export interface AdminLinkRow {
  id: string;
  slug: string;
  destination_url: string;
  source_tag: string;
  notify_on_click: boolean;
  expires_at?: string | null;
  max_clicks?: number | null;
  created_at: string;
  click_count: number;
}

export interface AdminStats {
  humanVisitors: number;
  humanEvents: number;
  botsFiltered: number;
  aiCrawlersDetected?: number;
  topSources: { name: string; count: number; isAiReferral?: boolean }[];
  topPages: { path: string; count: number }[];
}

export interface TrafficChartPoint {
  label: string;
  human: number;
  bot: number;
}

export interface CrawlerSummary {
  totalHits: number;
  aiCrawlerHits: number;
  searchEngineHits: number;
  socialPreviewHits: number;
  uniqueBots: number;
  uniquePaths: number;
}

export interface CrawlerBotRow {
  bot_name: string;
  bot_category: string;
  hits: number;
  last_seen_at: string;
}

export interface CrawlerPathRow {
  path: string;
  hits: number;
  bot_count: number;
}

export interface CrawlerHitRow {
  id: string;
  site: string | null;
  path: string | null;
  bot_name: string;
  bot_category: string;
  detection_reason: string | null;
  asn: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  created_at: string;
}

export interface CrawlersApiResponse {
  range: RangeKey;
  migrationRequired?: boolean;
  summary: CrawlerSummary;
  byBot: CrawlerBotRow[];
  byPath: CrawlerPathRow[];
  recent: CrawlerHitRow[];
  error?: string;
}

export interface WorkspaceSettingsDto {
  ownerUserId: string;
  telegramChatId: string | null;
  discordWebhookUrl: string | null;
  alertMode: "verified" | "conversions" | "all" | "off";
  minHumanScore: number;
  ignoreDatacenterAlerts: boolean;
  quietHoursStart: number | null;
  quietHoursEnd: number | null;
  timezone: string;
  digestEnabled: boolean;
  plan: "free" | "creator" | "pro" | "agency";
}

export const SLUG_REGEX = /^[a-z0-9][a-z0-9_-]*$/;

export function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateSlugInput(raw: string): string | null {
  const normalized = normalizeSlug(raw);
  if (!normalized) return null; // empty handled by required on submit
  if (normalized.length > 64) return "Slug must be 64 characters or fewer.";
  if (!SLUG_REGEX.test(normalized)) {
    return "Use letters, numbers, hyphens, or underscores only (must start with a letter or number).";
  }
  return null;
}

export function appendUtmParams(
  baseUrl: string,
  utm: { source?: string; medium?: string; campaign?: string }
): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    const s = utm.source?.trim();
    const m = utm.medium?.trim();
    const c = utm.campaign?.trim();
    if (s) url.searchParams.set("utm_source", s);
    if (m) url.searchParams.set("utm_medium", m);
    if (c) url.searchParams.set("utm_campaign", c);
    return url.toString();
  } catch {
    return trimmed;
  }
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "Never";
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return "Unknown";
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Unknown";
  }
}

export function formatDateTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return iso;
  }
}

export const AI_REFERRAL_ENGINES = [
  "chatgpt",
  "perplexity",
  "claude",
  "gemini",
  "copilot",
  "you.com",
  "poe",
];

export function isAiSourceName(name: string): boolean {
  const lower = name.toLowerCase();
  return AI_REFERRAL_ENGINES.some((eng) => lower.includes(eng));
}
