import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/vs/posthog`;

export const metadata: Metadata = {
  title: "TrueTraffic vs PostHog: Which Tracker Fits Your Site?",
  description:
    "An honest comparison of TrueTraffic and PostHog for both non-developers and engineers. Compare script weight, smart links, 0-100 Human Score, silent AI crawler logging, MCP tools, and pricing.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic vs PostHog: Which Tracker Fits Your Site?",
    description:
      "Honest side-by-side comparison of TrueTraffic and PostHog: ~3.4 KB gzipped script, smart links, silent AI crawler tracking, 8 live MCP tools, and pricing from $0 / ₦0.",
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
      "When to pick PostHog's full product analytics suite vs TrueTraffic's ~3.4 KB smart link attribution, 0-100 Human Score, and silent AI crawler logs.",
    images: ["/og-image.png?v=2"],
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Best for",
    linktrail:
      "Creators, stores, affiliates, founders, and devs who want fast smart-link-to-page timelines and quiet alerts",
    posthog:
      "Product and engineering teams running funnels, cohorts, feature flags, A/B tests, and session replays",
  },
  {
    feature: "Tracking script size",
    linktrail: "~3.4 KB gzipped / 12.2 KB raw (public/t.js served at /s.js)",
    posthog: "Larger multi-module SDK bundle (core + optional replay, surveys, flags)",
  },
  {
    feature: "Setup for non-developers",
    linktrail: "1 paste-in <script> tag + dashboard presets (Shopify, Carrd, WordPress)",
    posthog: "Usually needs a developer or GTM setup to name custom events and build dashboards",
  },
  {
    feature: "Branded smart links (/r/[slug])",
    linktrail: "Built in, stitches the link click directly to the on-site session",
    posthog: "Not a link shortener; relies on UTM tags and external shorteners",
  },
  {
    feature: "Bot & AI crawler handling",
    linktrail:
      "0-100 Human Score, human_verified signal, silent crawler_events table with 0 false alerts",
    posthog: "Focuses on filtering bots out of analytics rather than dedicated AEO crawler logs",
  },
  {
    feature: "Real-time human alerts",
    linktrail: "Native Telegram & Discord pings for verified humans only, plus quiet hours",
    posthog: "Webhook/destination pipelines configured per event or action",
  },
  {
    feature: "AI / IDE integration",
    linktrail: "8 live MCP tools at /api/mcp (list, create, update, delete, stats, crawlers, timelines)",
    posthog: "SQL/HogQL queries, API, and broader data warehouse integrations",
  },
  {
    feature: "Developer SDK",
    linktrail: "@truetraffic/sdk v0.1.0 with withTrueTrafficRewrites from @truetraffic/sdk/next",
    posthog: "Mature SDKs across JS, React, Next.js, Python, Go, Node, and mobile",
  },
  {
    feature: "Pricing",
    linktrail: "Free Starter ($0 / ₦0 mo) or flat Pro ($5 / ₦5,000 mo)",
    posthog: "Generous free monthly allowance, then usage-based billing per product",
  },
  {
    feature: "Feature flags, replays, surveys",
    linktrail: "No (intentionally narrow and fast)",
    posthog: "Yes, all built into one platform",
  },
];

const FAQS = [
  {
    q: "Is TrueTraffic a full replacement for PostHog?",
    a: "No. PostHog is a full product analytics suite with session replays, feature flags, A/B experiments, SQL queries, and mobile SDKs. TrueTraffic focuses strictly on smart link routing, lightweight ~3.4 KB gzipped attribution, verified human timelines, Telegram/Discord alerts, and silent AI crawler tracking.",
  },
  {
    q: "Can I run TrueTraffic and PostHog on the same site?",
    a: "Yes. Many builders keep PostHog for deep product funnels and feature flags while using TrueTraffic as their fast front-door link router, Telegram alert filter, and AEO crawler log. Because TrueTraffic's script is ~3.4 KB gzipped (12.2 KB raw), it adds negligible weight.",
  },
  {
    q: "Why would a non-developer pick TrueTraffic over PostHog?",
    a: "Store owners, creators, affiliates, and freelancers rarely need HogQL queries or event taxonomy workshops. TrueTraffic gives them one paste-in script, instant smart links, a plain-English visitor timeline, and phone alerts that only buzz for real people.",
  },
  {
    q: "Why do developers still pick TrueTraffic even if they already know PostHog?",
    a: "Because TrueTraffic ships a ~3.4 KB gzipped first-party-friendly script (/s.js with @truetraffic/sdk/next withTrueTrafficRewrites), catches AI crawlers like meta-webindexer in a dedicated crawler_events table instead of dropping them, and exposes 8 live MCP tools at /api/mcp for Cursor and Claude workflows.",
  },
  {
    q: "How much does TrueTraffic cost compared to usage-based billing?",
    a: "TrueTraffic stays predictable: Free Starter is $0 / ₦0 per month (5 smart links, 1,000 human events, 7-day history, AI crawler logs, Telegram/Discord alerts). Pro is a flat $5 / ₦5,000 per month (unlimited links, 50,000 human events, MCP API keys, CSV/JSON export, quiet hours, 1-year retention).",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: APP_URL,
        },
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
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function VsPostHogPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAF9] text-slate-900 transition-colors dark:bg-[#090D16] dark:text-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <MarketingHeader activePath="/vs/posthog" />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-100">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-700 dark:text-slate-200">TrueTraffic vs PostHog</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-teal-600/20 bg-teal-50 px-3 py-1 font-mono text-[11px] font-medium text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
            Honest tool comparison
          </div>

          <h1 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
            TrueTraffic vs PostHog: product suite or fast human attribution?
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
            PostHog is one of the best open-source product analytics platforms ever built.
            TrueTraffic does not try to copy it. If you need feature flags, session replays,
            and SQL funnels, pick PostHog. If you want branded smart links, a ~3.4 KB
            gzipped script, real-time Telegram alerts with zero bot spam, and silent AI
            crawler tracking in plain English, TrueTraffic fits better.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Start Free
            </Link>
            <Link
              href="/vs/bitly"
              className="inline-flex h-11 items-center rounded-xl border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Compare TrueTraffic vs Bitly
            </Link>
          </div>
        </section>

        {/* Honest Split */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-teal-600/25 bg-white p-6 dark:border-teal-500/30 dark:bg-slate-900/70">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                When TrueTraffic is the better fit
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                <li>
                  <strong className="text-slate-900 dark:text-white">Non-developers:</strong>{" "}
                  You run a Shopify store, newsletter, affiliate page, or freelance portfolio
                  and want to paste one script instead of learning event pipelines.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Smart links + site combined:</strong>{" "}
                  You share links on X, LinkedIn, GitHub, or WhatsApp and want the click
                  stitched directly to scroll depth and dwell time on your page.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Clean phone alerts:</strong>{" "}
                  You want Telegram or Discord pings only when a real person (0-100 Human
                  Score, <code className="font-mono text-xs">human_verified</code>) reads your
                  page.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">AI crawler visibility:</strong>{" "}
                  You want bots like <code className="font-mono text-xs">meta-webindexer</code>{" "}
                  logged silently in <code className="font-mono text-xs">crawler_events</code>{" "}
                  so you can measure AEO/GEO reach without polluting human stats.
                </li>
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                When PostHog is the better fit
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                <li>
                  <strong className="text-slate-900 dark:text-white">Deep product analytics:</strong>{" "}
                  Your SaaS team needs multi-step retention cohorts, complex funnel breakdowns,
                  and custom SQL/HogQL dashboards.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Session replays &amp; heatmaps:</strong>{" "}
                  You need DOM recordings to debug UX bugs inside a logged-in web app.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Feature flags &amp; experiments:</strong>{" "}
                  You roll out code behind percentage flags and run statistically backed A/B
                  tests.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Mobile &amp; warehouse ecosystems:</strong>{" "}
                  You already ship iOS/Android SDKs or sync events directly into BigQuery,
                  Snowflake, or Redshift.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Side-by-side comparison
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            How TrueTraffic and PostHog compare across day-to-day workflows for marketers,
            solo founders, and developers.
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-900/10 bg-white dark:border-slate-800 dark:bg-slate-900/70">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/8 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900">
                  <th className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-400">
                    Capability
                  </th>
                  <th className="px-5 py-3.5 font-semibold text-teal-800 dark:text-teal-300">
                    TrueTraffic
                  </th>
                  <th className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                    PostHog
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/8 dark:divide-slate-800">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="align-top">
                    <td className="px-5 py-4 font-medium text-slate-900 dark:text-slate-100">
                      {row.feature}
                    </td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                      {row.linktrail}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-400">
                      {row.posthog}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Dual audience cards */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-slate-900/8 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="font-mono text-xs font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
                For Store Owners, Affiliates &amp; Creators
              </div>
              <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                Skip the event taxonomy meeting
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                You just want to know which bio link, newsletter issue, or X post sent a real
                person who stayed, scrolled, and clicked your checkout button. TrueTraffic turns
                every visit into a plain-English timeline you can read in five seconds on your
                phone, at a flat $0 / ₦0 to start or $5 / ₦5,000 per month on Pro.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/8 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="font-mono text-xs font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
                For Developers &amp; AI Builders
              </div>
              <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                Tiny footprint plus 8 live MCP tools
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Embed <code className="font-mono text-xs">public/t.js</code> served at{" "}
                <code className="font-mono text-xs">/s.js</code> (~3.4 KB gzipped / 12.2 KB
                raw), or proxy it cleanly through Next.js using{" "}
                <code className="font-mono text-xs">withTrueTrafficRewrites</code> from{" "}
                <code className="font-mono text-xs">@truetraffic/sdk/next</code> (v0.1.0).
                Then query traffic, manage links, and inspect AI crawler sweeps straight
                from Cursor or Claude via the 8 live MCP tools at{" "}
                <code className="font-mono text-xs">/api/mcp</code>.
              </p>
            </div>
          </div>
        </section>

        {/* Verified live proof */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-slate-900 p-6 text-white sm:p-8 dark:border-teal-500/25 dark:bg-slate-900/90">
            <div className="font-mono text-xs font-medium uppercase tracking-wider text-teal-300">
              Verified live proof (Dec 19-21, 2026)
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              What real human vs crawler separation looks like in production
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Live data pulled directly from TrueTraffic&apos;s own MCP server over a 7-day
              window after the Dec 19 human verification upgrade.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="font-mono text-2xl font-semibold text-teal-300">52</div>
                <div className="mt-1 text-xs text-slate-300">Human visitors (7d)</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="font-mono text-2xl font-semibold text-teal-300">275</div>
                <div className="mt-1 text-xs text-slate-300">Verified human events (7d)</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="font-mono text-2xl font-semibold text-teal-300">132</div>
                <div className="mt-1 text-xs text-slate-300">
                  Silent bot hits (120 meta-webindexer, 10 HeadlessChrome, 2 WebDriver)
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="font-mono text-2xl font-semibold text-teal-300">0</div>
                <div className="mt-1 text-xs text-slate-300">False Telegram buzzes</div>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-400">
              The 120 <code className="font-mono text-slate-300">meta-webindexer</code> hits
              swept all 20 pages evenly (6 hits each). Every single one landed silently in{" "}
              <code className="font-mono text-slate-300">crawler_events</code> while real
              readers from Bengaluru, Singapore, Liangxiang, Mühlacker, and Lagos appeared
              cleanly in the human feed.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Frequently asked questions
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="min-w-0 rounded-2xl border border-slate-900/8 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-links & CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="min-w-0 rounded-2xl border border-teal-600/20 bg-teal-50/70 p-8 text-center dark:border-teal-500/30 dark:bg-teal-950/30">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Try TrueTraffic in two minutes
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Start on the Free Starter plan ($0 / ₦0 mo). Keep PostHog for deep product
              analytics if you need it, and let TrueTraffic handle your smart links, clean
              human alerts, and AI crawler log.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-6 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                Start Free
              </Link>
              <Link
                href="/mcp"
                className="inline-flex h-11 items-center rounded-xl border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore 8 MCP Tools
              </Link>
              <Link
                href="/ai-crawler-tracking"
                className="inline-flex h-11 items-center rounded-xl border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                AI Crawler Tracking
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <Link href="/vs/bitly" className="underline-offset-4 hover:underline">
                TrueTraffic vs Bitly
              </Link>
              <Link href="/" className="underline-offset-4 hover:underline">
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
