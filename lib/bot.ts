/**
 * Crawler & social preview bot isolation utilities.
 * Prevents link-preview fetchers from inflating human click analytics
 * or triggering real-time notifications.
 */

const BOT_USER_AGENT_PATTERN =
  /Twitterbot|LinkedInBot|Slackbot|Slack-ImgProxy|WhatsApp|Discordbot|facebookexternalhit|Facebot|TelegramBot|Applebot|Googlebot|bingbot|YandexBot|DuckDuckBot|Baiduspider|Pinterestbot|Pinterest\/|Embedly|Quora Link Preview|SkypeUriPreview|BitlyBot|vkShare|W3C_Validator|HeadlessChrome|PhantomJS|curl\/|wget\/|python-requests|Go-http-client/i;

/**
 * Returns true if the given User-Agent string belongs to a known
 * social preview crawler, search spider, or automated fetcher.
 */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) {
    return false;
  }
  return BOT_USER_AGENT_PATTERN.test(userAgent);
}

export type DeviceCategory = "Bot" | "Mobile" | "Tablet" | "Desktop";

/**
 * Classifies a User-Agent string into a coarse device category.
 */
export function parseDevice(
  userAgent: string | null | undefined
): DeviceCategory {
  if (!userAgent) {
    return "Desktop";
  }
  if (isBotUserAgent(userAgent)) {
    return "Bot";
  }
  if (/iPad|Tablet|PlayBook|Silk|(android(?!.*mobile))/i.test(userAgent)) {
    return "Tablet";
  }
  if (
    /Mobile|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini/i.test(
      userAgent
    )
  ) {
    return "Mobile";
  }
  return "Desktop";
}
