/**
 * Multi-layer bot, AI crawler (AEO/GEO), headless automation, and
 * datacenter ASN classifier for LinkTrail.
 *
 * Keeps LinkTrail alerts focused on genuine human visitors while enabling
 * silent AI crawler telemetry in `public.crawler_events`.
 */

export type BotCategory =
  | "ai_crawler"
  | "search_engine"
  | "social_preview"
  | "monitoring"
  | "headless"
  | "http_client"
  | "datacenter_suspicious"
  | "human";

export interface BotClassification {
  isBot: boolean;
  botName: string | null;
  botCategory: BotCategory;
  confidence: number;
  reason: string;
  isDatacenterAsn: boolean;
}

export interface ClassifyRequestInput {
  userAgent?: string | null;
  asn?: string | null;
  acceptLanguage?: string | null;
  secFetchMode?: string | null;
  webdriver?: boolean;
}

interface BotSignature {
  name: string;
  category: BotCategory;
  pattern: RegExp;
  confidence: number;
}

const BOT_SIGNATURES: BotSignature[] = [
  // AI crawlers & AEO/GEO agents (order matters: more specific names first)
  { name: "Meta-ExternalAgent", category: "ai_crawler", pattern: /meta-externalagent/i, confidence: 100 },
  { name: "Meta-ExternalFetcher", category: "ai_crawler", pattern: /meta-externalfetcher/i, confidence: 100 },
  { name: "meta-webindexer", category: "ai_crawler", pattern: /meta-webindexer/i, confidence: 100 },
  { name: "OAI-SearchBot", category: "ai_crawler", pattern: /oai-searchbot/i, confidence: 100 },
  { name: "ChatGPT-User", category: "ai_crawler", pattern: /chatgpt-user/i, confidence: 100 },
  { name: "GPTBot", category: "ai_crawler", pattern: /gptbot/i, confidence: 100 },
  { name: "ClaudeBot", category: "ai_crawler", pattern: /claudebot/i, confidence: 100 },
  { name: "Claude-Web", category: "ai_crawler", pattern: /claude-web/i, confidence: 100 },
  { name: "anthropic-ai", category: "ai_crawler", pattern: /anthropic-ai/i, confidence: 100 },
  { name: "Perplexity-User", category: "ai_crawler", pattern: /perplexity-user/i, confidence: 100 },
  { name: "PerplexityBot", category: "ai_crawler", pattern: /perplexitybot/i, confidence: 100 },
  { name: "Bytespider", category: "ai_crawler", pattern: /bytespider/i, confidence: 100 },
  { name: "CCBot", category: "ai_crawler", pattern: /ccbot/i, confidence: 100 },
  { name: "Amazonbot", category: "ai_crawler", pattern: /amazonbot/i, confidence: 100 },
  { name: "Google-Extended", category: "ai_crawler", pattern: /google-extended/i, confidence: 100 },
  { name: "Applebot-Extended", category: "ai_crawler", pattern: /applebot-extended/i, confidence: 100 },
  { name: "Diffbot", category: "ai_crawler", pattern: /diffbot/i, confidence: 98 },
  { name: "YouBot", category: "ai_crawler", pattern: /youbot/i, confidence: 98 },
  { name: "cohere-ai", category: "ai_crawler", pattern: /cohere-ai/i, confidence: 100 },

  // Headless browsers & automation frameworks
  { name: "HeadlessChrome", category: "headless", pattern: /headlesschrome/i, confidence: 99 },
  { name: "PhantomJS", category: "headless", pattern: /phantomjs/i, confidence: 99 },
  { name: "Playwright", category: "headless", pattern: /playwright/i, confidence: 98 },
  { name: "Puppeteer", category: "headless", pattern: /puppeteer/i, confidence: 98 },
  { name: "Selenium", category: "headless", pattern: /selenium/i, confidence: 98 },
  { name: "WebDriver", category: "headless", pattern: /webdriver/i, confidence: 95 },
  { name: "Headless Browser", category: "headless", pattern: /\bheadless\b/i, confidence: 92 },

  // Synthetic monitoring & perf scanners
  { name: "UptimeRobot", category: "monitoring", pattern: /uptimerobot/i, confidence: 100 },
  { name: "Pingdom", category: "monitoring", pattern: /pingdom/i, confidence: 100 },
  { name: "GTmetrix", category: "monitoring", pattern: /gtmetrix/i, confidence: 100 },
  { name: "Lighthouse", category: "monitoring", pattern: /lighthouse/i, confidence: 98 },
  { name: "PageSpeed", category: "monitoring", pattern: /pagespeed/i, confidence: 98 },
  { name: "W3C_Validator", category: "monitoring", pattern: /w3c_validator/i, confidence: 98 },

  // Social link preview fetchers
  { name: "Twitterbot", category: "social_preview", pattern: /twitterbot/i, confidence: 100 },
  { name: "LinkedInBot", category: "social_preview", pattern: /linkedinbot/i, confidence: 100 },
  { name: "Slack-ImgProxy", category: "social_preview", pattern: /slack-imgproxy/i, confidence: 100 },
  { name: "Slackbot", category: "social_preview", pattern: /slackbot/i, confidence: 100 },
  { name: "WhatsApp", category: "social_preview", pattern: /whatsapp/i, confidence: 98 },
  { name: "Discordbot", category: "social_preview", pattern: /discordbot/i, confidence: 100 },
  { name: "facebookexternalhit", category: "social_preview", pattern: /facebookexternalhit/i, confidence: 100 },
  { name: "Facebot", category: "social_preview", pattern: /facebot/i, confidence: 100 },
  { name: "TelegramBot", category: "social_preview", pattern: /telegrambot/i, confidence: 100 },
  { name: "Pinterestbot", category: "social_preview", pattern: /pinterestbot|pinterest\//i, confidence: 98 },
  { name: "Embedly", category: "social_preview", pattern: /embedly/i, confidence: 98 },
  { name: "Quora Link Preview", category: "social_preview", pattern: /quora link preview/i, confidence: 98 },
  { name: "SkypeUriPreview", category: "social_preview", pattern: /skypeuripreview/i, confidence: 98 },
  { name: "BitlyBot", category: "social_preview", pattern: /bitlybot/i, confidence: 98 },
  { name: "vkShare", category: "social_preview", pattern: /vkshare/i, confidence: 98 },

  // Search engine crawlers
  { name: "Googlebot", category: "search_engine", pattern: /googlebot/i, confidence: 100 },
  { name: "Bingbot", category: "search_engine", pattern: /bingbot/i, confidence: 100 },
  { name: "Applebot", category: "search_engine", pattern: /applebot/i, confidence: 98 },
  { name: "YandexBot", category: "search_engine", pattern: /yandexbot/i, confidence: 100 },
  { name: "DuckDuckBot", category: "search_engine", pattern: /duckduckbot/i, confidence: 100 },
  { name: "Baiduspider", category: "search_engine", pattern: /baiduspider/i, confidence: 100 },

  // Programmatic HTTP clients
  { name: "curl", category: "http_client", pattern: /\bcurl(?:\/|$|\s)/i, confidence: 99 },
  { name: "wget", category: "http_client", pattern: /\bwget\//i, confidence: 99 },
  { name: "python-requests", category: "http_client", pattern: /python-requests/i, confidence: 99 },
  { name: "Go-http-client", category: "http_client", pattern: /go-http-client/i, confidence: 99 },
  { name: "node-fetch", category: "http_client", pattern: /node-fetch/i, confidence: 98 },
  { name: "axios", category: "http_client", pattern: /\baxios\//i, confidence: 98 },
  { name: "undici", category: "http_client", pattern: /\bundici\b/i, confidence: 98 },
];

const GENERIC_BOT_PATTERN =
  /\b(bot|crawl|crawler|spider|slurp|scraper|fetcher|archiver)\b/i;

const CAMEL_CASE_BOT_PATTERN =
  /[a-z](Bot|Crawler|Spider|Scraper|Fetcher|Archiver)(?:\/|\b)/;

/**
 * Known cloud / datacenter / AI-crawler ASNs observed via `x-vercel-ip-as-number`.
 */
const DATACENTER_ASNS: Record<string, string> = {
  "32934": "Meta",
  "16509": "AWS",
  "14618": "AWS",
  "15169": "Google Cloud",
  "396982": "Google Cloud",
  "8075": "Microsoft Azure",
  "24940": "Hetzner",
  "14061": "DigitalOcean",
  "16276": "OVH",
  "31898": "Oracle Cloud",
  "13335": "Cloudflare",
  "20473": "Vultr",
  "63949": "Linode/Akamai",
  "396986": "ByteDance",
};

function normalizeAsn(asn?: string | null): string | null {
  if (!asn) return null;
  const digits = asn.trim().replace(/^AS/i, "");
  return /^\d+$/.test(digits) ? digits : null;
}

/**
 * Classifies an incoming HTTP request using User-Agent signatures,
 * WebDriver signal, empty UA checks, and datacenter ASN inspection.
 */
export function classifyRequest(input: ClassifyRequestInput): BotClassification {
  const ua = (input.userAgent ?? "").trim();
  const normalizedAsn = normalizeAsn(input.asn);
  const datacenterProvider = normalizedAsn ? DATACENTER_ASNS[normalizedAsn] : undefined;
  const isDatacenterAsn = Boolean(datacenterProvider);

  if (!ua) {
    return {
      isBot: true,
      botName: "Unknown/Empty UA",
      botCategory: "http_client",
      confidence: 95,
      reason: "empty_ua",
      isDatacenterAsn,
    };
  }

  for (const sig of BOT_SIGNATURES) {
    if (sig.pattern.test(ua)) {
      return {
        isBot: true,
        botName: sig.name,
        botCategory: sig.category,
        confidence: sig.confidence,
        reason: "ua_match",
        isDatacenterAsn,
      };
    }
  }

  if (input.webdriver === true) {
    return {
      isBot: true,
      botName: "WebDriver",
      botCategory: "headless",
      confidence: 95,
      reason: "webdriver_signal",
      isDatacenterAsn,
    };
  }

  const genericMatch =
    ua.match(GENERIC_BOT_PATTERN) || ua.match(CAMEL_CASE_BOT_PATTERN);
  if (genericMatch) {
    return {
      isBot: true,
      botName: genericMatch[1] ? `Generic ${genericMatch[1]}` : "Generic Bot",
      botCategory: "http_client",
      confidence: 85,
      reason: "ua_generic_match",
      isDatacenterAsn,
    };
  }

  if (isDatacenterAsn) {
    return {
      isBot: false,
      botName: datacenterProvider ? `${datacenterProvider} ASN` : null,
      botCategory: "datacenter_suspicious",
      confidence: 65,
      reason: `datacenter_asn:${normalizedAsn}`,
      isDatacenterAsn: true,
    };
  }

  // Slight suspicion heuristic if missing Accept-Language and Sec-Fetch-Mode on browser-like UA
  const hasAcceptLanguage = Boolean(input.acceptLanguage && input.acceptLanguage.trim());
  if (!hasAcceptLanguage && !input.secFetchMode) {
    return {
      isBot: false,
      botName: null,
      botCategory: "human",
      confidence: 60,
      reason: "no_accept_language",
      isDatacenterAsn: false,
    };
  }

  return {
    isBot: false,
    botName: null,
    botCategory: "human",
    confidence: 90,
    reason: "human_default",
    isDatacenterAsn: false,
  };
}

/**
 * Backward-compatible boolean helper matching known bots, AI crawlers,
 * headless automation, HTTP clients, and empty User-Agents.
 */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  return classifyRequest({ userAgent }).isBot;
}

export type DeviceCategory = "Bot" | "Mobile" | "Tablet" | "Desktop";

/**
 * Classifies a User-Agent string into a coarse device category.
 */
export function parseDevice(
  userAgent: string | null | undefined
): DeviceCategory {
  if (!userAgent || !userAgent.trim()) {
    return "Bot";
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
