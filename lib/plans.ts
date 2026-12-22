import crypto from "node:crypto";

export type PlanId = "free" | "pro" | "agency";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  priceUsd: number;
  priceNgn: number;
  maxLinks: number | null;
  maxEventsPerMonth: number;
  maxUptimeMonitors: number;
  historyDays: number;
  features: string[];
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free Starter",
    priceUsd: 0,
    priceNgn: 0,
    maxLinks: 10,
    maxEventsPerMonth: 5_000,
    maxUptimeMonitors: 1,
    historyDays: 7,
    features: [
      "10 Smart Links (/r/slug) + QR codes",
      "5,000 human events / month",
      "7-day visitor timelines",
      "Silent AI crawler (AEO/GEO) log",
      "1 uptime monitor + MCP server",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceUsd: 5,
    priceNgn: 5_000,
    maxLinks: null,
    maxEventsPerMonth: 100_000,
    maxUptimeMonitors: 10,
    historyDays: 90,
    features: [
      "Unlimited Smart Links + expiry & click caps",
      "100,000 human events / month",
      "90-day history + CSV/JSON exports",
      "10 uptime & SSL monitors",
      "Priority Telegram & Discord alerts",
    ],
  },
  agency: {
    id: "agency",
    name: "Scale / Agency",
    priceUsd: 19,
    priceNgn: 19_000,
    maxLinks: null,
    maxEventsPerMonth: 1_000_000,
    maxUptimeMonitors: 50,
    historyDays: 365,
    features: [
      "Unlimited Smart Links across client sites",
      "1,000,000 human events / month",
      "365-day retention + full exports",
      "50 uptime monitors + instant down alerts",
      "Multi-client AEO & funnel reporting",
    ],
  },
};

export function getPlanDefinition(plan: string | null | undefined): PlanDefinition {
  if (plan === "pro" || plan === "agency") return PLANS[plan];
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
