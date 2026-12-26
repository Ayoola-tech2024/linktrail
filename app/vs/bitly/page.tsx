import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/vs/bitly`;

export const metadata: Metadata = {
  title: "TrueTraffic vs Bitly: Clicks Only or Full Human Timelines?",
  description:
    "An honest comparison of TrueTraffic and Bitly. Compare post-click behavior tracking, bot filtering, QR codes, expiry limits, AI crawler logs, MCP tools, and pricing.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic vs Bitly: Clicks Only or Full Human Timelines?",
    description:
      "Bitly counts the click. TrueTraffic shows you what real people did next, filters out bots, includes QR codes and expiry dates, and logs AI crawlers silently.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic vs Bitly comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic vs Bitly: Clicks Only or Full Human Timelines?",
    description:
      "When to pick Bitly vs TrueTraffic for post-click timelines, bot filtering, QR codes, and AI crawler tracking.",
    images: ["/og-image.png?v=2"],
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Best for",
    truetraffic:
      "Stores, creators, affiliates, and founders who want to know what happens after the click",
    bitly:
      "Large marketing teams running high-volume branded links, print QR campaigns, and link-in-bio pages",
  },
  {
    feature: "After the click",
    truetraffic:
      "Scroll depth, reading time, key button clicks, and a plain-English visitor timeline",
    bitly: "Stops at the redirect (click count, timestamp, referrer, broad city)",
  },
  {
    feature: "Bot & preview filtering",
    truetraffic:
      "Filters out preview bots and AI crawlers before alerting; logs bots separately",
    bitly: "Link previews and scrapers can inflate raw click totals",
  },
  {
    feature: "QR codes, expiry & click caps",
    truetraffic: "Included free (PNG/SVG downloads, optional expiry date, max human clicks)",
    bitly: "Strong QR generator; dynamic controls scale with paid plans",
  },
  {
    feature: "AI crawler (AEO) logs",
    truetraffic: "Built in (tracks Meta, OpenAI, Claude, and Perplexity quietly)",
    bitly: "Not built in",
  },
  {
    feature: "Real-time human alerts",
    truetraffic: "Telegram & Discord alerts for verified humans only, plus quiet hours",
    bitly: "Dashboard reports rather than human-verified phone pings",
  },
  {
    feature: "Developers & AI tools",
    truetraffic: "8 live MCP tools (/api/mcp) + published @truetraffic/sdk on npm",
    bitly: "Mature REST API for bulk shortening",
  },
  {
    feature: "Pricing",
    truetraffic: "Starter $0 / ₦0 (10 links), Creator $5 / ₦5,000 (unlimited), Growth Pro $12, Scale $29",
    bitly: "Limited free tier; higher paid tiers per link volume and seats",
  },
];

const FAQS = [
  {
    q: "What is the main difference between TrueTraffic and Bitly?",
    a: "Bitly stops at the redirect and counts clicks. TrueTraffic pairs short links (with QR codes, expiry dates, and click caps) with a lightweight script so you can see whether a real human scrolled, stayed, and clicked Checkout, while keeping bots silent.",
  },
  {
    q: "When should I stick with Bitly?",
    a: "If you manage enterprise team governance, hosted Link-in-Bio pages, or thousands of print packaging QR codes across large departments, Bitly is built for that.",
  },
  {
    q: "Why do click counts often look higher than real sales?",
    a: "Messaging apps, social link-preview fetchers, security scanners, and AI crawlers visit URLs automatically right after you post them. TrueTraffic filters those out and only alerts you on real human engagement.",
  },
  {
    q: "Can I use TrueTraffic without coding?",
    a: "Yes. Create short links and download QR codes straight from the dashboard, then paste one single line into Shopify, WordPress, Webflow, or Carrd.",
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
          name: "TrueTraffic vs Bitly",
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

export default function VsBitlyPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/vs/bitly" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link href="/" className="hover:text-[#111827] dark:hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#111827] dark:text-white">TrueTraffic vs Bitly</span>
            </nav>

            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              Click counts, or what happened after the click?
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Bitly is great for simple shortening and hosted bio pages.
              TrueTraffic picks up where Bitly stops: it filters out bots, shows
              how far real people read and what they clicked, includes QR codes
              and expiry dates, and logs AI crawlers quietly.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center rounded-full bg-[#111827] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                Start free
              </Link>
              <Link
                href="/vs/posthog"
                className="inline-flex h-12 items-center rounded-full border border-black/12 bg-white px-7 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              >
                Compare vs PostHog
              </Link>
            </div>
          </div>
        </section>

        {/* Honest Split */}
        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-black/8 bg-white p-8 dark:border-white/10 dark:bg-[#13161B]">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                Pick TrueTraffic when...
              </h2>
              <ul className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                <li>You want to know if visitors scrolled, stayed, and clicked Buy or Download CV.</li>
                <li>You are tired of preview bots inflating click totals and spamming alerts.</li>
                <li>You want QR codes (PNG/SVG), expiry dates, and click caps included free.</li>
                <li>You want AI crawler logs and 8 MCP tools for Cursor and Claude.</li>
              </ul>
            </div>

            <div className="rounded-3xl bg-[#F2F0EC] p-8 dark:bg-[#111419]">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                Stick with Bitly when...
              </h2>
              <ul className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                <li>You need a hosted Link-in-Bio page builder inside one vendor.</li>
                <li>You manage enterprise SSO permissions across large marketing teams.</li>
                <li>You only link to third-party sites where you cannot paste a tag.</li>
                <li>You want Bitly&apos;s print packaging QR design suite.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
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
                      Bitly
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
                        {row.bitly}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Proof */}
        <section className="px-5 py-10 sm:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl bg-[#111827] p-8 text-white sm:p-12 dark:bg-[#13161B] dark:ring-1 dark:ring-white/10">
            <p className="text-sm font-medium text-teal-300">
              Live proof (Dec 19 to 21, 2026)
            </p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
              132 bot hits silenced while real readers came through clean.
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
              <div>
                <p className="font-display text-4xl font-semibold">52</p>
                <p className="mt-1 text-sm text-neutral-400">Real visitors (7d)</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold">275</p>
                <p className="mt-1 text-sm text-neutral-400">Verified events</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold">132</p>
                <p className="mt-1 text-sm text-neutral-400">Bots logged quietly</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold text-teal-300">0</p>
                <p className="mt-1 text-sm text-neutral-400">False phone alerts</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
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
                href="/vs/posthog"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs PostHog
              </Link>
              <Link
                href="/vs/better-stack"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs Better Stack
              </Link>
              <Link
                href="/ai-visibility"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                AI Visibility Checker
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
