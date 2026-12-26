import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/vs/posthog`;

export const metadata: Metadata = {
  title: "TrueTraffic vs PostHog: Which Tracker Fits Your Site?",
  description:
    "An honest comparison of TrueTraffic and PostHog. Compare setup time, script weight, smart links, bot filtering, AI crawler logs, MCP tools, and pricing.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic vs PostHog: Which Tracker Fits Your Site?",
    description:
      "PostHog is built for engineering teams running replays and experiments. TrueTraffic gives you smart links, plain-English human timelines, and quiet AI crawler logs in two minutes.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic vs PostHog comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic vs PostHog: Which Tracker Fits Your Site?",
    description:
      "When to pick PostHog vs TrueTraffic for smart links, quiet bot filtering, and plain-English visitor timelines.",
    images: ["/og-image.png?v=2"],
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Best for",
    truetraffic:
      "Stores, creators, affiliates, and founders who want fast answers with zero dashboard clutter",
    posthog:
      "Product teams running retention cohorts, feature flags, A/B tests, and session replays",
  },
  {
    feature: "Setup for non-developers",
    truetraffic: "One paste-in line + smart link presets (Shopify, WordPress, Carrd, Webflow)",
    posthog: "Usually needs a developer to define custom events and build dashboards",
  },
  {
    feature: "Tracking script size",
    truetraffic: "~3.4 KB gzipped (12.2 KB raw), cookieless, zero dependencies",
    posthog: "Larger multi-module SDK (core + optional replay, surveys, flags)",
  },
  {
    feature: "Smart links & QR codes",
    truetraffic: "Built in (PNG/SVG QR codes, expiry dates, click caps, stitched sessions)",
    posthog: "Not a link shortener; requires external shorteners or manual UTMs",
  },
  {
    feature: "Bot & AI crawler logs",
    truetraffic:
      "0-100 Human Score, silent AI crawler log (Meta, OpenAI, Claude, Perplexity), 0 false alerts",
    posthog: "Focuses on filtering bots out rather than dedicated AEO crawler tracking",
  },
  {
    feature: "Real-time human alerts",
    truetraffic: "Telegram & Discord pings for verified humans only, plus quiet hours",
    posthog: "Configured via webhook and destination pipelines",
  },
  {
    feature: "AI / IDE workflow",
    truetraffic: "8 live MCP tools (/api/mcp) + published @truetraffic/sdk on npm",
    posthog: "HogQL/SQL queries, API, and warehouse sync",
  },
  {
    feature: "Pricing",
    truetraffic: "Starter $0 / ₦0 (10 links, 5k events), Creator $5 / ₦5,000, Growth Pro $12, Scale $29",
    posthog: "Free monthly allowance, then usage-based billing per product",
  },
];

const FAQS = [
  {
    q: "Is TrueTraffic a full replacement for PostHog?",
    a: "No. PostHog is a full product analytics suite with session replays, feature flags, A/B experiments, and SQL queries. TrueTraffic focuses strictly on smart links, seeing what real visitors did after clicking, quiet bot filtering, Telegram/Discord alerts, and AI crawler logs.",
  },
  {
    q: "Can I run TrueTraffic and PostHog on the same site?",
    a: "Yes. Many builders keep PostHog for deep product funnels while using TrueTraffic for smart links, clean Telegram alerts, and silent AI crawler tracking.",
  },
  {
    q: "Why would a non-developer pick TrueTraffic over PostHog?",
    a: "Store owners, creators, and freelancers rarely need HogQL queries or event taxonomy workshops. TrueTraffic turns every visit into a plain-English timeline you can read in five seconds on your phone.",
  },
  {
    q: "Can I pay in Naira or USD?",
    a: "Yes. Start free with no card required ($0 / ₦0 for 10 links and 5,000 events/mo). Creator is $5 / ₦5,000 mo, Growth Pro is $12 / ₦12,000 mo, and Scale is $29 / ₦29,000 mo via Paystack.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "TrueTraffic vs PostHog",
          item: PAGE_URL,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default function VsPostHogPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/vs/posthog" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link href="/" className="hover:text-[#111827] dark:hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#111827] dark:text-white">TrueTraffic vs PostHog</span>
            </nav>

            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              Full product suite, or simple human clarity?
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              PostHog is great for engineering teams running feature flags,
              replays, and SQL funnels. TrueTraffic is built for people who want
              short links, plain-English visitor timelines, clean phone alerts,
              and silent AI crawler tracking without spending an hour setting it
              up.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center rounded-full bg-[#111827] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                Start free
              </Link>
              <Link
                href="/vs/bitly"
                className="inline-flex h-12 items-center rounded-full border border-black/12 bg-white px-7 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              >
                Compare vs Bitly
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-black/8 bg-white p-8 dark:border-white/10 dark:bg-[#13161B]">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                Pick TrueTraffic when...
              </h2>
              <ul className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                <li>You run a store, newsletter, affiliate page, or portfolio and want zero clutter.</li>
                <li>You want short links stitched directly to reading time, scroll depth, and clicks.</li>
                <li>You want phone alerts only when real people show up, never bots.</li>
                <li>You want AI crawler logs and 8 MCP tools ready out of the box.</li>
              </ul>
            </div>

            <div className="rounded-3xl bg-[#F2F0EC] p-8 dark:bg-[#111419]">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                Pick PostHog when...
              </h2>
              <ul className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                <li>Your team needs deep retention cohorts and custom SQL/HogQL dashboards.</li>
                <li>You want DOM session replays to debug UX inside a logged-in app.</li>
                <li>You ship behind feature flags and run statistical A/B experiments.</li>
                <li>You already pipe events into BigQuery, Snowflake, or Redshift.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Side-by-side comparison
            </h2>

            <div className="mt-8 overflow-x-auto rounded-3xl border border-black/8 bg-white dark:border-white/10 dark:bg-[#13161B]">
              <table className="w-full min-w-[620px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-black/8 dark:border-white/10">
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Capability
                    </th>
                    <th className="px-6 py-4 font-semibold text-[#0F766E] dark:text-teal-400">
                      TrueTraffic
                    </th>
                    <th className="px-6 py-4 font-semibold text-[#374151] dark:text-[#D1D5DB]">
                      PostHog
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 dark:divide-white/8">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="align-top">
                      <td className="px-6 py-4 font-medium text-[#111827] dark:text-white">
                        {row.feature}
                      </td>
                      <td className="px-6 py-4 text-[#374151] dark:text-[#E5E7EB]">
                        {row.truetraffic}
                      </td>
                      <td className="px-6 py-4 text-[#6B7280] dark:text-[#9CA3AF]">
                        {row.posthog}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Questions
            </h2>
            <div className="mt-8 divide-y divide-black/8 border-y border-black/8 dark:divide-white/10 dark:border-white/10">
              {FAQS.map((item) => (
                <details key={item.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-base font-semibold text-[#111827] dark:text-white">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl font-normal text-[#9CA3AF] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm font-medium text-[#4B5563] dark:text-[#9CA3AF]">
              <Link
                href="/vs/bitly"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs Bitly
              </Link>
              <Link
                href="/vs/better-stack"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs Better Stack
              </Link>
              <Link
                href="/mcp"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                MCP Server Docs
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
