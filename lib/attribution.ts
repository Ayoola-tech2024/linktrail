/**
 * Traffic attribution extraction, AI referral engine detection,
 * and Human-Signal Score (0–100) calculation for LinkTrail.
 */

export interface AttributionData {
  referrer: string | null;
  referrerHost: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  refParam: string | null;
  isAiReferral: boolean;
  aiReferralEngine: string | null;
}

export interface ExtractAttributionInput {
  referrer?: string | null;
  path?: string | null;
  properties?: Record<string, unknown>;
  site?: string | null;
}

const AI_REFERRAL_ENGINES: { match: RegExp; name: string }[] = [
  { match: /^(chatgpt\.com|chat\.openai\.com)$/i, name: "ChatGPT" },
  { match: /(^|\.)perplexity\.ai$/i, name: "Perplexity" },
  { match: /(^|\.)claude\.ai$/i, name: "Claude" },
  { match: /^gemini\.google\.com$/i, name: "Gemini" },
  { match: /^copilot\.microsoft\.com$/i, name: "Copilot" },
  { match: /(^|\.)meta\.ai$/i, name: "Meta AI" },
];

/**
 * Returns the AI assistant/search engine name if the referrer host
 * belongs to a known AI referral source.
 */
export function detectAiReferral(host?: string | null): string | null {
  if (!host) return null;
  const normalized = host.trim().toLowerCase().replace(/^www\./, "");
  for (const engine of AI_REFERRAL_ENGINES) {
    if (engine.match.test(normalized)) {
      return engine.name;
    }
  }
  return null;
}

function cleanString(value: unknown, maxLen = 256): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function normalizeHost(rawHost: string | null): string | null {
  if (!rawHost) return null;
  return rawHost.trim().toLowerCase().replace(/^www\./, "") || null;
}

function parseSiteHost(site?: string | null): string | null {
  if (!site) return null;
  const trimmed = site.trim();
  if (!trimmed) return null;
  if (trimmed.includes("://")) {
    try {
      return normalizeHost(new URL(trimmed).hostname);
    } catch {
      return null;
    }
  }
  return normalizeHost(trimmed.split("/")[0].split(":")[0]);
}

function parseReferrerHost(
  referrer: string | null,
  site?: string | null
): { referrer: string | null; referrerHost: string | null } {
  if (!referrer) {
    return { referrer: null, referrerHost: null };
  }
  try {
    const parsed = new URL(referrer);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { referrer: null, referrerHost: null };
    }
    const host = normalizeHost(parsed.hostname);
    const siteHost = parseSiteHost(site);
    if (host && siteHost && host === siteHost) {
      // Ignore internal self-referrals
      return { referrer: null, referrerHost: null };
    }
    return {
      referrer: referrer.slice(0, 1024),
      referrerHost: host,
    };
  } catch {
    return { referrer: null, referrerHost: null };
  }
}

function parseQueryParams(path?: string | null): URLSearchParams {
  if (!path) return new URLSearchParams();
  const qIndex = path.indexOf("?");
  if (qIndex === -1) return new URLSearchParams();
  const hashIndex = path.indexOf("#", qIndex);
  const query =
    hashIndex === -1 ? path.slice(qIndex + 1) : path.slice(qIndex + 1, hashIndex);
  return new URLSearchParams(query);
}

/**
 * Extracts normalized first-touch / per-hit attribution from referrer,
 * URL query string, and event properties.
 */
export function extractAttribution(
  input: ExtractAttributionInput
): AttributionData {
  const props = input.properties ?? {};
  const rawReferrer =
    cleanString(input.referrer, 1024) ??
    cleanString(props.referrer, 1024) ??
    cleanString(props.referer, 1024);

  const { referrer, referrerHost } = parseReferrerHost(rawReferrer, input.site);
  const params = parseQueryParams(input.path);

  const utmSource =
    cleanString(props.utm_source, 128) ??
    cleanString(params.get("utm_source"), 128) ??
    (params.get("gclid")
      ? "google_ads"
      : params.get("fbclid")
        ? "meta_ads"
        : params.get("twclid")
          ? "x_ads"
          : null);

  const utmMedium =
    cleanString(props.utm_medium, 128) ??
    cleanString(params.get("utm_medium"), 128) ??
    (params.get("gclid") || params.get("fbclid") || params.get("twclid")
      ? "cpc"
      : null);

  const utmCampaign =
    cleanString(props.utm_campaign, 128) ??
    cleanString(params.get("utm_campaign"), 128);

  const utmTerm =
    cleanString(props.utm_term, 128) ?? cleanString(params.get("utm_term"), 128);

  const utmContent =
    cleanString(props.utm_content, 128) ??
    cleanString(params.get("utm_content"), 128);

  const refParam =
    cleanString(props.ref_param, 128) ??
    cleanString(props.ref, 128) ??
    cleanString(params.get("ref"), 128);

  const aiReferralEngine = detectAiReferral(referrerHost);

  return {
    referrer,
    referrerHost,
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
    refParam,
    isAiReferral: Boolean(aiReferralEngine),
    aiReferralEngine,
  };
}

export interface HumanScoreSignals {
  hasPointerOrKey?: boolean;
  hasScroll?: boolean;
  maxScroll?: number;
  dwellMs?: number;
  pageviews?: number;
  webdriver?: boolean;
  isDatacenterAsn?: boolean;
  hasAcceptLanguage?: boolean;
  isVerifiedSignal?: boolean;
}

/**
 * Computes a 0–100 Human-Signal Score combining behavioral engagement
 * with edge/browser authenticity signals.
 */
export function computeHumanScore(signals: HumanScoreSignals): number {
  let score = 20; // Baseline for non-bot UA passing initial check

  if (signals.hasAcceptLanguage !== false) {
    score += 10;
  }

  if (signals.isVerifiedSignal) {
    score += 20;
  }

  if (signals.hasPointerOrKey) {
    score += 20;
  }

  const maxScroll = signals.maxScroll ?? 0;
  if (signals.hasScroll || maxScroll > 0) {
    score += maxScroll >= 50 ? 15 : 10;
  }

  const dwellMs = signals.dwellMs ?? 0;
  if (dwellMs >= 10_000) {
    score += 15;
  } else if (dwellMs >= 3_000) {
    score += 10;
  }

  if ((signals.pageviews ?? 0) >= 2) {
    score += 5;
  }

  if (signals.webdriver === true) {
    score -= 45;
  }

  if (signals.isDatacenterAsn === true) {
    score -= 35;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}
