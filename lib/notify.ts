/**
 * Real-time notification dispatcher (Telegram Bot API & Discord Webhooks).
 * Executes asynchronously in server-side background contexts without blocking
 * HTTP redirects or event ingestion responses.
 */

export interface AlertPayload {
  eventName: string;
  slug?: string | null;
  sourceTag?: string | null;
  site?: string | null;
  path?: string | null;
  country?: string | null;
  city?: string | null;
  device?: string | null;
  sessionId: string;
  isBot?: boolean;
  notifyOnClick?: boolean;
  properties?: Record<string, unknown>;
}

const HIGH_VALUE_EVENTS = new Set([
  "download_cv",
  "contact_click",
  "book_intro_call",
  "pricing_viewed",
  "signup_click",
  "outbound_click",
]);

/**
 * Determines whether an alert should fire for a given event.
 * Never fires for bots. Fires if `notifyOnClick` is enabled or if the event
 * is a designated high-value interaction.
 */
export function shouldSendAlert(payload: AlertPayload): boolean {
  if (payload.isBot) {
    return false;
  }
  if (payload.notifyOnClick) {
    return true;
  }
  return HIGH_VALUE_EVENTS.has(payload.eventName);
}

function formatLocation(
  city?: string | null,
  country?: string | null
): string {
  const parts = [city, country].filter(
    (part): part is string => Boolean(part && part.trim())
  );
  return parts.length > 0 ? parts.join(", ") : "Unknown location";
}

function formatAlertText(payload: AlertPayload): string {
  const location = formatLocation(payload.city, payload.country);
  const device = payload.device || "Unknown device";
  const slugPart = payload.slug ? `/${payload.slug}` : payload.path || "/";
  const sourcePart = payload.sourceTag ? ` (${payload.sourceTag})` : "";

  const lines = [
    `LinkTrail Alert: ${payload.eventName}`,
    `Target: ${slugPart}${sourcePart}`,
    `Visitor: ${location} · ${device}`,
  ];

  if (payload.site) {
    lines.push(`Site: ${payload.site}${payload.path || ""}`);
  }

  lines.push(`Session: ${payload.sessionId}`);
  return lines.join("\n");
}

async function sendTelegramAlert(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return;
  }

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(4000),
    }
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error("Telegram alert failed:", response.status, body);
  }
}

async function sendDiscordAlert(text: string): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return;
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text }),
    signal: AbortSignal.timeout(4000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error("Discord alert failed:", response.status, body);
  }
}

/**
 * Dispatches notifications to configured Telegram and Discord channels
 * if the event passes bot and intent filtering. Never throws.
 */
export async function dispatchAlert(payload: AlertPayload): Promise<void> {
  if (!shouldSendAlert(payload)) {
    return;
  }

  const text = formatAlertText(payload);

  await Promise.allSettled([
    sendTelegramAlert(text),
    sendDiscordAlert(text),
  ]).catch((err) => {
    console.error("Unexpected alert dispatch error:", err);
  });
}
