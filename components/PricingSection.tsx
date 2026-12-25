"use client";

import { useState } from "react";
import Link from "next/link";

export interface MarketingPlan {
  id: string;
  name: string;
  tagline: string;
  priceUsd: string;
  priceNgn: string;
  cadence: string;
  ctaLabel: string;
  ctaHref: string;
  highlighted: boolean;
  features: string[];
}

export function PricingSection({ tiers }: { tiers: MarketingPlan[] }) {
  const [currency, setCurrency] = useState<"USD" | "NGN">("USD");

  return (
    <div>
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-4xl dark:text-[#F3F4F6]">
            Simple, honest pricing.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563] sm:text-lg dark:text-[#9CA3AF]">
            Start free with no card required. Upgrade anytime in USD or Naira.
          </p>
        </div>

        <div
          role="group"
          aria-label="Choose currency"
          className="inline-flex rounded-full border border-black/10 bg-[#F2F0EC] p-1 dark:border-white/10 dark:bg-[#1A1E25]"
        >
          {(["USD", "NGN"] as const).map((code) => {
            const active = currency === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-white text-[#111827] shadow-xs dark:bg-[#0B0D10] dark:text-white"
                    : "text-[#4B5563] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white"
                }`}
              >
                {code === "USD" ? "$ USD" : "₦ NGN"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={`flex flex-col justify-between rounded-2xl p-7 transition-all duration-200 ${
              tier.highlighted
                ? "bg-[#111827] text-white shadow-[0_24px_60px_-24px_rgba(17,24,39,0.45)] dark:bg-[#161B22] dark:ring-1 dark:ring-teal-400/35"
                : "border border-black/8 bg-white text-[#111827] hover:border-black/16 dark:border-white/8 dark:bg-[#13161B] dark:text-[#F3F4F6] dark:hover:border-white/16"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                {tier.highlighted && (
                  <span className="rounded-full bg-teal-400/15 px-2.5 py-0.5 text-xs font-medium text-teal-300">
                    Popular
                  </span>
                )}
              </div>

              <p
                className={`mt-2 text-sm leading-6 ${
                  tier.highlighted
                    ? "text-neutral-300"
                    : "text-[#6B7280] dark:text-[#9CA3AF]"
                }`}
              >
                {tier.tagline}
              </p>

              <div className="mt-7 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-semibold tracking-tight">
                  {currency === "USD" ? tier.priceUsd : tier.priceNgn}
                </span>
                <span
                  className={`text-sm ${
                    tier.highlighted
                      ? "text-neutral-400"
                      : "text-[#6B7280] dark:text-[#9CA3AF]"
                  }`}
                >
                  {tier.cadence}
                </span>
              </div>

              <ul
                className={`mt-7 space-y-3 border-t pt-6 text-sm leading-6 ${
                  tier.highlighted
                    ? "border-white/12 text-neutral-200"
                    : "border-black/8 text-[#374151] dark:border-white/8 dark:text-[#D1D5DB]"
                }`}
              >
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 text-sm ${
                        tier.highlighted
                          ? "text-teal-300"
                          : "text-[#0F766E] dark:text-teal-400"
                      }`}
                    >
                      &#10003;
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={tier.ctaHref}
              className={`mt-8 inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors ${
                tier.highlighted
                  ? "bg-white text-[#111827] hover:bg-neutral-100"
                  : "bg-[#F2F0EC] text-[#111827] hover:bg-[#E7E4DE] dark:bg-white/8 dark:text-white dark:hover:bg-white/14"
              }`}
            >
              {tier.ctaLabel}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
