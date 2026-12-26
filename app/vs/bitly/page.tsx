import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/vs/bitly`;

export const metadata: Metadata = {
  title: "TrueTraffic vs Bitly: Clicks Only or Full Human Timelines?",
  description:
    "An honest comparison of TrueTraffic and Bitly for creators, stores, affiliates, and developers. Compare post-click tracking, bot filtering, AI crawler logs, MCP tools, and pricing.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic vs Bitly: Clicks Only or Full Human Timelines?",
    description:
      "Bitly counts the click. TrueTraffic stitches the click to real scroll depth, dwell time, 0-100 Human Score, silent AI crawler logs, and 8 live MCP tools from $0 / ₦0.",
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
      "When to pick Bitly for enterprise short links and QR codes vs TrueTraffic for post-click attribution, bot filtering, and AI crawler tracking.",
    images: ["/og-image.png?v=2"],
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Best for",
    linktrail:
      "Creators, stores, affiliates, founders, and devs who want to know what happens after the click",
    bitly:
      "Brands and marketing teams focused on high-volume short links, QR codes, and link-in-bio pages",
  },
  {
    feature: "What you see after a click",
    linktrail:
      "Scroll depth, dwell time, outbound clicks, key actions, and a plain-English visitor timeline",
    bitly: "Click count, timestamp, referrer, and broad location at the redirect layer",
  },
  {
    feature: "Tracking script option",
    linktrail: "~3.4 KB gzipped / 12.2 KB raw (public/t.js served at /s.js)",
    bitly: "Redirect-only; does not install on your site to measure reading or checkout behavior",
  },
  {
    feature: "Bot & preview crawler filtering",
    linktrail:
      "0-100 Human Score, human_verified signal, and silent crawler_events table with 0 false alerts",
    bitly: "Link previews and automated crawlers can inflate raw click totals",
  },
  {
    feature: "AI crawler / AEO tracking",
    linktrail: "Built in (logs meta-webindexer, GPTBot, ClaudeBot, PerplexityBot silently)",
    bitly: "Not built in",
  },
  {
    feature: "Real-time human alerts",
    linktrail: "Telegram & Discord alerts for verified humans only, plus quiet hours",
    bitly: "Dashboard reporting; no native Telegram/Discord human-verified visitor pings",
  },
  {
    feature: "QR codes & link-in-bio pages",
    linktrail: "No (focused on smart links, attribution, and crawler intelligence)",
    bitly: "Yes, mature QR code generator and Link-in-Bio builder",
  },
  {
    feature: "Developer & AI workflow",
    linktrail:
      "8 live MCP tools at /api/mcp plus @truetraffic/sdk v0.1.0 (withTrueTrafficRewrites for Next.js)",
    bitly: "Established REST API for programmatic link shortening and campaign management",
  },
  {
    feature: "Pricing",
    linktrail: "Free Starter ($0 / ₦0 mo, 5 links) or flat Pro ($5 / ₦5,000 mo, unlimited links)",
    bitly: "Limited free tier; paid plans scale up by link volume, QR codes, and team seats",
  },
];

const FAQS = [
  {
    q: "What is the main difference between TrueTraffic and Bitly?",
    a: "Bitly stops at the redirect: it counts how many times a link was clicked. TrueTraffic gives you smart links plus an optional ~3.4 KB gzipped script (/s.js) so you can see whether a real human scrolled, stayed, and took action, while logging AI crawlers silently.",
  },
  {
    q: "When should I stick with Bitly?",
    a: "If you print QR codes on packaging, manage enterprise custom-domain governance across dozens of marketers, or need Bitly's Link-in-Bio builder, Bitly is built for that. TrueTraffic does not try to be a print-QR suite.",
  },
  {
    q: "Why do Bitly click counts often look higher than real sales?",
    a: "Messaging apps, social link-preview fetchers, security scanners, and AI crawlers visit URLs automatically right after you post them. TrueTraffic separates those out with a 0-100 Human Score and only sends alerts when a real person scrolls, taps, moves their pointer, or stays visibly for 3+ seconds.",
  },
  {
    q: "Can I use TrueTraffic without knowing how to code?",
    a: "Yes. Creators, affiliates, and online store owners can create smart links right in the dashboard and paste one script tag into Shopify, WordPress, or Carrd. No npm or developer setup is required.",
  },
  {
    q: "What do developers get with TrueTraffic that Bitly does not offer?",
    a: "A ~3.4 KB gzipped (12.2 KB raw) script with a Next.js rewrite helper (withTrueTrafficRewrites from @truetraffic/sdk/next v0.1.0), a dedicated crawler_events table for AEO/GEO tracking, and 8 live MCP tools at /api/mcp for Cursor and Claude.",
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
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function VsBitlyPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAF9] text-slate-900 transition-colors dark:bg-[#090D16] dark:text-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <MarketingHeader activePath="/vs/bitly" />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-100">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-700 dark:text-slate-200">TrueTraffic vs Bitly</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-teal-600/20 bg-teal-50 px-3 py-1 font-mono text-[11px] font-medium text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
            Honest tool comparison
          </div>

          <h1 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
            TrueTraffic vs Bitly: raw click counters or real human timelines?
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
            Bitly invented the mainstream link shortener and remains a solid choice for
            QR codes, link-in-bio pages, and big brand teams. TrueTraffic starts where Bitly
            stops: it connects the click to a ~3.4 KB gzipped on-site script, filters out
            bots with a 0-100 Human Score, pings you only for real readers, and logs AI
            crawlers silently.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Start Free
            </Link>
            <Link
              href="/vs/posthog"
              className="inline-flex h-11 items-center rounded-xl border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Compare TrueTraffic vs PostHog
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
                  <strong className="text-slate-900 dark:text-white">Post-click proof:</strong>{" "}
                  You want to know if a visitor from X, Instagram, or email actually scrolled
                  to 100%, stayed past 3 seconds, and clicked your offer.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">No inflated bot clicks:</strong>{" "}
                  Every visit gets a 0-100 Human Score and{" "}
                  <code className="font-mono text-xs">human_verified</code> check before it
                  triggers a Telegram or Discord alert.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Unlimited links at $5 / ₦5,000 mo:</strong>{" "}
                  Start free at $0 / ₦0 mo (5 smart links) and upgrade to unlimited smart
                  links plus 50,000 human events without surprise tiers.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">AI crawler &amp; MCP support:</strong>{" "}
                  See which pages AI bots sweep silently in{" "}
                  <code className="font-mono text-xs">crawler_events</code> and manage links
                  via 8 live MCP tools at <code className="font-mono text-xs">/api/mcp</code>.
                </li>
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                When Bitly is the better fit
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                <li>
                  <strong className="text-slate-900 dark:text-white">Print &amp; QR campaigns:</strong>{" "}
                  You print thousands of QR codes on flyers, retail packaging, or event badges
                  and want dynamic QR design controls.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Link-in-bio pages:</strong>{" "}
                  You want a hosted mini-page with buttons and templates all inside one vendor.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Enterprise team governance:</strong>{" "}
                  You need SSO, large-team permissions, and custom branded short-domain
                  management across multiple departments.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Third-party destinations only:</strong>{" "}
                  You only ever link to sites you do not control (no place to paste a script),
                  so redirect-level stats are all you need.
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
            Redirect-only link shortening vs smart links paired with lightweight human
            verification and AI crawler logging.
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
                    Bitly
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
                      {row.bitly}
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
                Clicks do not pay rent. Real readers do.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                A post can show 200 link clicks while only 40 real people ever read past the
                headline. TrueTraffic shows you who actually came from Google, X, or WhatsApp,
                how long they stayed, and how far they scrolled. Paste one tag into Shopify,
                WooCommerce, WordPress, or Carrd and get clean alerts in plain English.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/8 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="font-mono text-xs font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
                For Developers &amp; AI Builders
              </div>
              <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                Programmable links, SDK proxy, and 8 MCP tools
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Create, update, inspect, and delete smart links right from Cursor or Claude
                using TrueTraffic&apos;s 8 live MCP tools at{" "}
                <code className="font-mono text-xs">/api/mcp</code>. On your Next.js app,
                add <code className="font-mono text-xs">withTrueTrafficRewrites</code> from{" "}
                <code className="font-mono text-xs">@truetraffic/sdk/next</code> (v0.1.0) to
                serve the ~3.4 KB gzipped (12.2 KB raw) script first-party at{" "}
                <code className="font-mono text-xs">/s.js</code>.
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
              132 bot hits caught silently while real readers came through clean
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              A raw shortener would have inflated these numbers. TrueTraffic logged the bot
              sweep quietly and kept the human timeline accurate.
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
                  Silent bots (120 meta-webindexer, 10 HeadlessChrome, 2 WebDriver)
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="font-mono text-2xl font-semibold text-teal-300">0</div>
                <div className="mt-1 text-xs text-slate-300">False Telegram buzzes</div>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-400">
              Real verified sessions arrived from <code className="font-mono text-slate-300">google.com</code>,{" "}
              <code className="font-mono text-slate-300">t.co</code>, and{" "}
              <code className="font-mono text-slate-300">aocr.org</code> across Bengaluru IN
              (1m 22s, 100% scroll), Singapore SG (59s, 100% scroll), Liangxiang CN (43s,
              100% scroll), Mühlacker DE (1m 43s, 100% scroll), and Lagos NG Mobile (24s
              from t.co, 20s from Google).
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
              Move beyond click counters
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Start free on TrueTraffic ($0 / ₦0 mo) and see which links bring real humans,
              how far they scroll, and which AI crawlers sweep your pages quietly.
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
              <Link href="/vs/posthog" className="underline-offset-4 hover:underline">
                TrueTraffic vs PostHog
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
