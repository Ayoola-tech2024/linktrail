import crypto from "node:crypto";

export type PlanId = "free" | "creator" | "pro" | "agency";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  priceUsd: number;
  priceNgn: number;
  maxLinks: number | null;
  maxEventsPerMonth: number;
  maxUptimeMonitors: number;
  historyDays: number;
  highlighted?: boolean;
  features: string[];
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Starter",
    tagline: "Everything you need to kill bot noise on day one.",
    priceUsd: 0,
    priceNgn: 0,
    maxLinks: 10,
    maxEventsPerMonth: 5_000,
    maxUptimeMonitors: 1,
    historyDays: 7,
    features: [
      "10 Smart Links (/r/slug) + QR codes",
      "5,000 human events / month",
      "0-100 Human Score + bot filtering",
      "Silent AI crawler (AEO/GEO) log",
      "7-day visitor timelines",
      "1 uptime monitor + Telegram/Discord alerts",
    ],
  },
  creator: {
    id: "creator",
    name: "Creator",
    tagline: "For solo builders, online stores, and affiliates.",
    priceUsd: 5,
    priceNgn: 5_000,
    maxLinks: null,
    maxEventsPerMonth: 50_000,
    maxUptimeMonitors: 5,
    historyDays: 90,
    features: [
      "Unlimited Smart Links + source tags",
      "50,000 human events / month",
      "90-day history + CSV/JSON export",
      "Quiet hours & custom alert rules",
      "5 uptime & latency monitors",
      "Personal MCP API keys (/api/mcp)",
    ],
  },
  pro: {
    id: "pro",
    name: "Growth Pro",
    tagline: "For growing SaaS products, stores, and SEO/AEO teams.",
    priceUsd: 12,
    priceNgn: 12_000,
    maxLinks: null,
    maxEventsPerMonth: 250_000,
    maxUptimeMonitors: 15,
    historyDays: 365,
    highlighted: true,
    features: [
      "Everything in Creator, plus:",
      "250,000 human events / month",
      "1-year event & AI crawler retention",
      "15 uptime & SSL monitors",
      "AI referral attribution (ChatGPT, Perplexity, Claude)",
      "Priority support",
    ],
  },
  agency: {
    id: "agency",
    name: "Scale / Agency",
    tagline: "For agencies and teams managing multiple client sites.",
    priceUsd: 29,
    priceNgn: 29_000,
    maxLinks: null,
    maxEventsPerMonth: 1_000_000,
    maxUptimeMonitors: 50,
    historyDays: 365,
    features: [
      "Unlimited Smart Links across client sites",
      "1,000,000 human events / month",
      "50 uptime monitors + instant down alerts",
      "Multi-client AEO & funnel reporting",
      "365-day full retention & bulk exports",
      "Dedicated onboarding",
    ],
  },
};

export function getPlanDefinition(plan: string | null | undefined): PlanDefinition {
  if (plan === "creator" || plan === "pro" || plan === "agency") {
    return PLANS[plan];
  }
  return PLANS.free;
}

export function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(signatureHeader, "utf8")
    );
  } catch {
    return false;
  }
}
