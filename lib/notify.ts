/**
 * Real-time notification dispatcher (Telegram Bot API & Discord Webhooks).
 * Supports per-workspace routing, alert modes, minimum human-score thresholds,
 * datacenter ASN muting, quiet hours, rich HTML Telegram formatting, and
 * Discord embeds. Never throws inside background `after()` hooks.
 */

import { getDb } from "@/lib/db";
import { getAppOrigin } from "@/lib/env";

export type AlertMode = "verified" | "conversions" | "all" | "off";

export interface WorkspaceNotificationSettings {
  ownerUserId: string;
  telegramChatId: string | null;
  discordWebhookUrl: string | null;
  alertMode: AlertMode;
  minHumanScore: number;
  ignoreDatacenterAlerts: boolean;
  quietHoursStart: number | null;
  quietHoursEnd: number | null;
  timezone: string;
  digestEnabled: boolean;
  plan: "free" | "creator" | "pro" | "agency";
}

export interface AlertPayload {
  eventName: string;
  ownerUserId?: string | null;
  slug?: string | null;
  sourceTag?: string | null;
  site?: string | null;
  path?: string | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  device?: string | null;
  sessionId: string;
  isBot?: boolean;
  isDatacenterAsn?: boolean;
  notifyOnClick?: boolean;
  referrer?: string | null;
  referrerHost?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  refParam?: string | null;
  aiReferralEngine?: string | null;
  humanScore?: number | null;
  properties?: Record<string, unknown>;
}

export const HIGH_VALUE_EVENTS = new Set([
  "download_cv",
  "contact_click",
  "book_intro_call",
  "pricing_viewed",
  "signup_click",
  "outbound_click",
  "purchase",
  "signup",
  "lead",
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getDefaultSettings(ownerUserId: string): WorkspaceNotificationSettings {
  return {
    ownerUserId,
    telegramChatId: null,
    discordWebhookUrl: null,
    alertMode: "verified",
    minHumanScore: 30,
    ignoreDatacenterAlerts: true,
    quietHoursStart: null,
    quietHoursEnd: null,
    timezone: "UTC",
    digestEnabled: false,
    plan: "free",
  };
}

/**
 * Loads per-workspace notification settings from `public.workspace_settings`.
 * Gracefully falls back to defaults if the table has not been migrated yet.
 */
export async function getWorkspaceNotificationSettings(
  ownerUserId?: string | null
): Promise<WorkspaceNotificationSettings | null> {
  if (!ownerUserId) return null;

  try {
    const sql = getDb();
    const rows = (await sql`
      select
        owner_user_id,
        telegram_chat_id,
        discord_webhook_url,
        alert_mode,
        min_human_score,
        ignore_datacenter_alerts,
        quiet_hours_start,
        quiet_hours_end,
        timezone,
        digest_enabled,
        plan
      from public.workspace_settings
      where owner_user_id = ${ownerUserId}
      limit 1
    `) as {
      owner_user_id: string;
      telegram_chat_id: string | null;
      discord_webhook_url: string | null;
      alert_mode: string;
      min_human_score: number;
      ignore_datacenter_alerts: boolean;
      quiet_hours_start: number | null;
      quiet_hours_end: number | null;
      timezone: string | null;
      digest_enabled: boolean;
      plan: string;
    }[];

    const row = rows[0];
    if (!row) return getDefaultSettings(ownerUserId);

    const validModes: AlertMode[] = ["verified", "conversions", "all", "off"];
    const alertMode: AlertMode = validModes.includes(row.alert_mode as AlertMode)
      ? (row.alert_mode as AlertMode)
      : "verified";

    return {
      ownerUserId: row.owner_user_id,
      telegramChatId: row.telegram_chat_id?.trim() || null,
      discordWebhookUrl: row.discord_webhook_url?.trim() || null,
      alertMode,
      minHumanScore: Number.isFinite(Number(row.min_human_score))
        ? Number(row.min_human_score)
        : 30,
      ignoreDatacenterAlerts: Boolean(row.ignore_datacenter_alerts),
      quietHoursStart:
        row.quiet_hours_start !== null && row.quiet_hours_start !== undefined
          ? Number(row.quiet_hours_start)
          : null,
      quietHoursEnd:
        row.quiet_hours_end !== null && row.quiet_hours_end !== undefined
          ? Number(row.quiet_hours_end)
          : null,
      timezone: row.timezone?.trim() || "UTC",
      digestEnabled: Boolean(row.digest_enabled),
      plan:
        row.plan === "creator" || row.plan === "pro" || row.plan === "agency"
          ? row.plan
          : "free",
    };
  } catch {
    // Table may not exist yet on an unmigrated database.
    return getDefaultSettings(ownerUserId);
  }
}

/**
 * Returns true if the current time in the workspace's timezone falls inside
 * the configured quiet hours window.
 */
export function isWithinQuietHours(
  settings: Pick<
    WorkspaceNotificationSettings,
    "quietHoursStart" | "quietHoursEnd" | "timezone"
  >,
  now: Date = new Date()
): boolean {
  const { quietHoursStart: start, quietHoursEnd: end, timezone } = settings;
  if (
    start === null ||
    end === null ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start === end
  ) {
    return false;
  }

  let hour = now.getUTCHours();
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: timezone || "UTC",
    }).format(now);
    const parsed = Number(formatted);
    if (Number.isFinite(parsed)) {
      hour = parsed === 24 ? 0 : parsed;
    }
  } catch {
    hour = now.getUTCHours();
  }

  if (start < end) {
    return hour >= start && hour < end;
  }
  // Overnight window (e.g., 22 -> 7)
  return hour >= start || hour < end;
}

/**
 * Determines whether an alert should fire based on bot status and event type.
 * Exported for backward compatibility.
 */
export function shouldSendAlert(payload: AlertPayload): boolean {
  if (payload.isBot) {
    return false;
  }
  if (payload.notifyOnClick) {
    return true;
  }
  if (payload.eventName === "human_verified") {
    return true;
  }
  return HIGH_VALUE_EVENTS.has(payload.eventName);
}

function formatLocation(
  city?: string | null,
  region?: string | null,
  country?: string | null
): string {
  const parts = [city, region, country].filter(
    (part): part is string => Boolean(part && part.trim())
  );
  return parts.length > 0 ? parts.join(", ") : "Unknown location";
}

function formatSourceSummary(payload: AlertPayload): string {
  if (payload.aiReferralEngine) {
    const extra = payload.utmCampaign ? ` · campaign=${payload.utmCampaign}` : "";
    return `${payload.aiReferralEngine} (AI Referral)${extra}`;
  }

  const parts: string[] = [];
  if (payload.sourceTag) parts.push(payload.sourceTag);
  if (payload.referrerHost && payload.referrerHost !== payload.sourceTag) {
    parts.push(payload.referrerHost);
  }
  if (payload.utmSource) parts.push(`utm_source=${payload.utmSource}`);
  if (payload.utmMedium) parts.push(`utm_medium=${payload.utmMedium}`);
  if (payload.utmCampaign) parts.push(`utm_campaign=${payload.utmCampaign}`);
  if (payload.refParam) parts.push(`ref=${payload.refParam}`);

  return parts.length > 0 ? parts.join(" · ") : "Direct";
}

function formatAlertBadge(eventName: string): string {
  if (eventName === "human_verified") return "Verified Human Visitor";
  if (eventName === "link_click") return "Smart Link Click";
  return eventName
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatSignalSummary(payload: AlertPayload): string | null {
  const props = payload.properties ?? {};
  const details: string[] = [];

  if (typeof props.signal_trigger === "string" && props.signal_trigger.trim()) {
    details.push(`trigger: ${props.signal_trigger.trim()}`);
  }
  if (typeof props.dwell_ms === "number" && props.dwell_ms > 0) {
    const secs = Math.max(1, Math.round(props.dwell_ms / 1000));
    details.push(`dwell: ${secs}s`);
  }
  if (typeof props.depth === "number" && props.depth > 0) {
    details.push(`scroll: ${props.depth}%`);
  }

  return details.length > 0 ? details.join(" · ") : null;
}

function formatTelegramHtml(payload: AlertPayload): string {
  const badge = formatAlertBadge(payload.eventName);
  const source = formatSourceSummary(payload);
  const target = payload.slug
    ? `/r/${payload.slug}`
    : `${payload.site || ""}${payload.path || "/"}`;
  const location = formatLocation(payload.city, payload.region, payload.country);
  const device = payload.device || "Unknown device";
  const score =
    typeof payload.humanScore === "number"
      ? `${payload.humanScore}/100`
      : null;
  const signalSummary = formatSignalSummary(payload);

  const lines = [
    `<b>TrueTraffic · ${escapeHtml(badge)}</b>`,
    `<b>Source:</b> ${escapeHtml(source)}`,
    `<b>Target:</b> ${escapeHtml(target)}`,
    `<b>Visitor:</b> ${escapeHtml(location)} · ${escapeHtml(device)}`,
  ];

  if (score) {
    lines.push(
      `<b>Human Score:</b> ${escapeHtml(score)}${signalSummary ? ` (${escapeHtml(signalSummary)})` : ""}`
    );
  } else if (signalSummary) {
    lines.push(`<b>Signal:</b> ${escapeHtml(signalSummary)}`);
  }

  if (payload.isDatacenterAsn) {
    lines.push(`<i>Note: Datacenter / VPN ASN detected</i>`);
  }

  lines.push(`<b>Session:</b> <code>${escapeHtml(payload.sessionId)}</code>`);
  return lines.join("\n");
}

function buildDiscordEmbed(payload: AlertPayload) {
  const badge = formatAlertBadge(payload.eventName);
  const source = formatSourceSummary(payload);
  const target = payload.slug
    ? `/r/${payload.slug}`
    : `${payload.site || ""}${payload.path || "/"}`;
  const location = formatLocation(payload.city, payload.region, payload.country);
  const device = payload.device || "Unknown device";
  const score =
    typeof payload.humanScore === "number"
      ? `${payload.humanScore}/100`
      : "N/A";
  const signalSummary = formatSignalSummary(payload);

  const fields = [
    { name: "Source", value: source, inline: true },
    { name: "Human Score", value: score, inline: true },
    { name: "Target", value: target, inline: false },
    { name: "Visitor", value: `${location} · ${device}`, inline: true },
  ];

  if (signalSummary) {
    fields.push({ name: "Signals", value: signalSummary, inline: true });
  }

  const dashboardUrl = `${getAppOrigin()}/dashboard`;
  return {
    title: `TrueTraffic · ${badge}`,
    url: dashboardUrl,
    color: HIGH_VALUE_EVENTS.has(payload.eventName)
      ? 0x10b981
      : payload.eventName === "human_verified"
        ? 0x0ea5e9
        : 0x6366f1,
    fields,
    footer: { text: `Session: ${payload.sessionId}` },
    timestamp: new Date().toISOString(),
  };
}

function resolveChannels(
  ownerUserId: string | null | undefined,
  settings: WorkspaceNotificationSettings | null
): { telegramToken: string; telegramChatId: string; discordWebhookUrl: string } {
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const defaultOwnerId = process.env.DEFAULT_ALERT_OWNER_ID?.trim() || "";
  const allowEnvFallback = defaultOwnerId
    ? !ownerUserId || ownerUserId === defaultOwnerId
    : ownerUserId == null;

  const telegramChatId =
    settings?.telegramChatId ||
    (allowEnvFallback ? process.env.TELEGRAM_CHAT_ID?.trim() || "" : "");

  const discordWebhookUrl =
    settings?.discordWebhookUrl ||
    (allowEnvFallback ? process.env.DISCORD_WEBHOOK_URL?.trim() || "" : "");

  return { telegramToken, telegramChatId, discordWebhookUrl };
}

async function sendTelegramMessage(
  token: string,
  chatId: string,
  htmlText: string
): Promise<{ ok: boolean; error?: string }> {
  const dashboardUrl = `${getAppOrigin()}/dashboard`;
  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: {
          inline_keyboard: [
            [{ text: "Open Dashboard", url: dashboardUrl }],
          ],
        },
      }),
      signal: AbortSignal.timeout(4000),
    }
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error("Telegram alert failed:", response.status, body);
    return { ok: false, error: `Telegram HTTP ${response.status}` };
  }
  return { ok: true };
}

const DISCORD_WEBHOOK_URL_REGEX =
  /^https:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+(?:\?.*)?$/;

async function sendDiscordEmbed(
  webhookUrl: string,
  embed: ReturnType<typeof buildDiscordEmbed>
): Promise<{ ok: boolean; error?: string }> {
  if (!DISCORD_WEBHOOK_URL_REGEX.test(webhookUrl)) {
    console.error("Discord alert blocked: invalid webhook URL");
    return { ok: false, error: "Invalid Discord webhook URL" };
  }
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embeds: [embed] }),
    signal: AbortSignal.timeout(4000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error("Discord alert failed:", response.status, body);
    return { ok: false, error: `Discord HTTP ${response.status}` };
  }
  return { ok: true };
}

/**
 * Dispatches notifications to the owner's configured Telegram and Discord
 * channels after checking bot status, workspace alert mode, minimum human
 * score, datacenter ASN preference, and quiet hours. Never throws.
 */
export async function dispatchAlert(
  payload: AlertPayload
): Promise<{ sent: boolean; reason?: string }> {
  try {
    if (payload.isBot) {
      return { sent: false, reason: "bot_filtered" };
    }

    const isConversion = HIGH_VALUE_EVENTS.has(payload.eventName);
    const settings = await getWorkspaceNotificationSettings(payload.ownerUserId);

    if (settings) {
      if (settings.alertMode === "off") {
        return { sent: false, reason: "alerts_disabled" };
      }
      if (settings.alertMode === "conversions" && !isConversion) {
        return { sent: false, reason: "conversions_only" };
      }
      if (
        settings.alertMode !== "all" &&
        !shouldSendAlert(payload)
      ) {
        return { sent: false, reason: "not_alertable_event" };
      }
      if (
        settings.ignoreDatacenterAlerts &&
        payload.isDatacenterAsn &&
        !isConversion
      ) {
        return { sent: false, reason: "datacenter_muted" };
      }
      if (
        !isConversion &&
        payload.eventName !== "link_click" &&
        typeof payload.humanScore === "number" &&
        payload.humanScore < settings.minHumanScore
      ) {
        return { sent: false, reason: "below_min_human_score" };
      }
      if (isWithinQuietHours(settings)) {
        return { sent: false, reason: "quiet_hours" };
      }
    } else if (!shouldSendAlert(payload)) {
      return { sent: false, reason: "not_alertable_event" };
    }

    const { telegramToken, telegramChatId, discordWebhookUrl } = resolveChannels(
      payload.ownerUserId,
      settings
    );

    if ((!telegramToken || !telegramChatId) && !discordWebhookUrl) {
      return { sent: false, reason: "no_channels_configured" };
    }

    const jobs: Promise<{ ok: boolean; error?: string }>[] = [];
    if (telegramToken && telegramChatId) {
      jobs.push(
        sendTelegramMessage(telegramToken, telegramChatId, formatTelegramHtml(payload))
      );
    }
    if (discordWebhookUrl) {
      jobs.push(sendDiscordEmbed(discordWebhookUrl, buildDiscordEmbed(payload)));
    }

    const results = await Promise.allSettled(jobs);
    const anySent = results.some(
      (r) => r.status === "fulfilled" && r.value.ok
    );
    return anySent
      ? { sent: true }
      : { sent: false, reason: "delivery_failed" };
  } catch (err) {
    console.error("Unexpected alert dispatch error:", err);
    return { sent: false, reason: "unexpected_error" };
  }
}

/**
 * Sends a test notification to the workspace's configured Telegram/Discord
 * channels (or platform fallback if permitted).
 */
export async function sendTestAlert(
  settings: WorkspaceNotificationSettings
): Promise<{ ok: boolean; error?: string }> {
  const { telegramToken, telegramChatId, discordWebhookUrl } = resolveChannels(
    settings.ownerUserId,
    settings
  );

  if ((!telegramToken || !telegramChatId) && !discordWebhookUrl) {
    return {
      ok: false,
      error: "No Telegram chat ID or Discord webhook URL is configured.",
    };
  }

  const testPayload: AlertPayload = {
    eventName: "human_verified",
    ownerUserId: settings.ownerUserId,
    site: "linktrail.app",
    path: "/test-alert",
    country: "US",
    city: "San Francisco",
    device: "Desktop",
    referrerHost: "chatgpt.com",
    aiReferralEngine: "ChatGPT",
    utmSource: "test",
    utmCampaign: "setup_verification",
    humanScore: 92,
    sessionId: "test-alert-session",
    notifyOnClick: true,
    properties: { signal_trigger: "test_button", dwell_ms: 4000 },
  };

  const jobs: Promise<{ ok: boolean; error?: string }>[] = [];
  if (telegramToken && telegramChatId) {
    jobs.push(
      sendTelegramMessage(telegramToken, telegramChatId, formatTelegramHtml(testPayload))
    );
  }
  if (discordWebhookUrl) {
    jobs.push(sendDiscordEmbed(discordWebhookUrl, buildDiscordEmbed(testPayload)));
  }

  const results = await Promise.allSettled(jobs);
  const errors: string[] = [];
  let succeeded = false;

  for (const res of results) {
    if (res.status === "fulfilled" && res.value.ok) {
      succeeded = true;
    } else if (res.status === "fulfilled" && res.value.error) {
      errors.push(res.value.error);
    } else if (res.status === "rejected") {
      errors.push(res.reason instanceof Error ? res.reason.message : "Request failed");
    }
  }

  return succeeded
    ? { ok: true }
    : { ok: false, error: errors.join("; ") || "Failed to send test alert." };
}
