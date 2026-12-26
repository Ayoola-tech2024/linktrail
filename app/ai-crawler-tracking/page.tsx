import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/ai-crawler-tracking`;

export const metadata: Metadata = {
  title: "AI Crawler Tracking & Bot-Free Human Analytics",
  description:
    "Separate real human readers from AI crawlers and headless bots. TrueTraffic uses a 0-100 Human Score, silently logs GPTBot, ClaudeBot, PerplexityBot, and Meta-ExternalAgent, and sends zero false Telegram alerts.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "AI Crawler Tracking & Bot-Free Human Analytics",
    description:
      "See which AI crawlers sweep your pages without inflating visitor counts or buzzing your phone. Real proof: 132 bot hits caught silently with 0 false alerts.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic AI Crawler Tracking and Silent AEO Logging",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Crawler Tracking & Bot-Free Human Analytics",
    description:
      "Keep real human timelines clean while logging OAI-SearchBot, ClaudeBot, PerplexityBot, and meta-webindexer silently.",
    images: ["/og-image.png?v=2"],
  },
};

const REAL_READER_SESSIONS = [
  {
    location: "Mühlacker, DE",
    source: "google.com / organic",
    engagement: "1m 43s dwell · 100% scroll",
    device: "Desktop",
  },
  {
    location: "Bengaluru, IN",
    source: "google.com / organic",
    engagement: "1m 22s dwell · 100% scroll",
    device: "Desktop",
  },
  {
    location: "Singapore, SG",
    source: "aocr.org / referral",
    engagement: "59s dwell · 100% scroll",
    device: "Desktop",
  },
  {
    location: "Liangxiang, CN",
    source: "google.com / organic",
    engagement: "43s dwell · 100% scroll",
    device: "Desktop",
  },
  {
    location: "Lagos, NG",
    source: "t.co (X) & google.com",
    engagement: "24s from t.co · 20s from Google",
    device: "Mobile",
  },
];

const TRACKED_CRAWLERS = [
  {
    name: "OAI-SearchBot",
    owner: "OpenAI",
    purpose: "Indexes pages for ChatGPT Search citations and answers.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "ChatGPT-User",
    owner: "OpenAI",
    purpose: "Fetches a live URL when a user asks ChatGPT to read it.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "PerplexityBot",
    owner: "Perplexity",
    purpose: "Crawls and indexes content for Perplexity answer citations.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "ClaudeBot",
    owner: "Anthropic",
    purpose: "Reads public documentation and pages for Claude retrieval.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "Applebot-Extended",
    owner: "Apple",
    purpose: "Supports Apple Intelligence and web discovery indexing.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "Meta-ExternalAgent / meta-webindexer",
    owner: "Meta",
    purpose: "Broad automated web sweeps across site pages for Meta AI.",
    action: "Caught silently (120 hits in Dec 19-21 proof)",
  },
  {
    name: "Googlebot",
    owner: "Google",
    purpose: "Primary search engine crawler for classic SEO and AI Overviews.",
    action: "Allowed in robots.ts · Logged silently",
  },
  {
    name: "Bingbot",
    owner: "Microsoft",
    purpose: "Powers Bing search results and Copilot web grounding.",
    action: "Allowed in robots.ts · Logged silently",
  },
];

const ROBOTS_EXCERPT = `{
  userAgent: [
    "Googlebot",
    "Bingbot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "ClaudeBot",
    "Applebot-Extended",
  ],
  allow: ["/", "/mcp", "/ai-crawler-tracking", "/llms.txt", "/llms-full.txt"],
  disallow: ["/admin", "/dashboard", "/api/", "/r/"],
}`;

const FAQS = [
  {
    q: "Why did my analytics spike with zero sales or replies?",
    a: "Most sudden spikes come from link preview fetchers, headless browsers, or AI indexers sweeping every page on your site. Standard trackers count those hits as visitors. TrueTraffic routes them into crawler_events instead so your human stats and Telegram alerts stay quiet and trustworthy.",
  },
  {
    q: "How does TrueTraffic tell a real human apart from a bot?",
    a: "Every session starts with a 0-100 Human Score combining request headers, automation signals (like HeadlessChrome or WebDriver), and on-page behavior from the ~3.4 KB gzipped /s.js script. A visitor emits human_verified only after 3 seconds of visible tab dwell or real interaction such as scrolling, pointer movement, touch, or key presses.",
  },
  {
    q: "Should I block AI crawlers or let them read my site?",
    a: "For most creators, stores, and SaaS teams, blocking AI search crawlers hurts discovery inside ChatGPT, Perplexity, and Claude. TrueTraffic takes the opposite approach: welcome them via robots.ts, point them to /llms.txt and /llms-full.txt, and log their hits silently so they never pollute human metrics.",
  },
  {
    q: "Can I check my AI crawler logs inside Claude or Cursor?",
    a: "Yes. On TrueTraffic Pro ($5 / ₦5,000 mo), you can connect the remote MCP server at /api/mcp and call the get_ai_crawler_stats tool directly from Claude Desktop, Claude Code, Cursor, or Windsurf.",
  },
  {
    q: "How heavy is the tracking script on my website?",
    a: "The embed script (public/t.js, served at /s.js) is ~3.4 KB gzipped (12.2 KB raw), dependency-free, and cookieless. It stores one sessionStorage UUID for stitching first-touch UTM/referrer attribution without recording keystrokes or form inputs.",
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
          name: "AI Crawler Tracking",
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

export default function AiCrawlerTrackingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafaf9] text-slate-900 dark:bg-[#090d16] dark:text-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/ai-crawler-tracking" />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-600/20 bg-teal-50/80 px-3 py-1 font-mono text-[11px] font-medium text-teal-800 dark:border-teal-400/25 dark:bg-teal-950/50 dark:text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0d9488] dark:bg-[#2dd4bf]" />
                AEO / GEO Intelligence · Silent Bot Logging
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50">
                Know when AI crawlers visit, without buzzing your phone
              </h1>

              <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-400">
                Ever seen a sudden traffic jump on your store or blog with zero
                real replies? Most analytics tools mix human buyers with Meta,
                OpenAI, and headless bots. TrueTraffic verifies real readers with
                a 0-100 Human Score and quietly records every AI crawler sweep
                in a separate log with zero false Telegram alerts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-[#2dd4bf] dark:text-slate-950 dark:hover:bg-teal-300"
                >
                  Start Filtering Bots Free
                </Link>
                <a
                  href="#live-proof"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  See Dec 19-21 Live Proof
                </a>
                <Link
                  href="/mcp"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Query via MCP &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Verified Live Proof (Dec 19-21, 2026) */}
        <section
          id="live-proof"
          className="border-b border-slate-900/8 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/40"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                Verified Production Proof · Dec 19-21, 2026
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                132 bot hits caught silently. 0 false phone alerts.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Real numbers pulled straight from TrueTraffic&apos;s own live MCP
                endpoint over a 7-day window. Every real reader stayed separate
                from automated crawlers.
              </p>
            </div>

            {/* KPI Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Real Human Visitors (7d)
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  52
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Verified with dwell &amp; interaction signals
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Human Events (7d)
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  275
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Scroll depth, clicks, and dwell milestones
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-teal-600/25 bg-teal-50/60 p-6 dark:border-teal-400/25 dark:bg-teal-950/30">
                <p className="font-mono text-[11px] uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  Silent Bot Hits Caught
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-teal-900 dark:text-teal-100">
                  132
                </p>
                <p className="mt-1 text-xs text-teal-800/80 dark:text-teal-300/80">
                  Logged cleanly to <code className="font-mono">crawler_events</code>
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  False Telegram Buzzes
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-[#0d9488] dark:text-[#2dd4bf]">
                  0
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  After the Dec 19 bot-filtering upgrade
                </p>
              </div>
            </div>

            {/* Bot Breakdown + Real Readers */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 lg:col-span-5 min-w-0 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">
                  Silent bot breakdown (132 hits)
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Routed to <code className="font-mono">crawler_events</code>{" "}
                  with zero alert noise.
                </p>

                <ul className="mt-5 space-y-4">
                  <li>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        meta-webindexer
                      </span>
                      <span className="font-mono font-semibold text-teal-700 dark:text-teal-300">
                        120 hits
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full w-[91%] rounded-full bg-[#0d9488] dark:bg-[#2dd4bf]" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Swept all 20 pages evenly (6 hits each).
                    </p>
                  </li>
                  <li>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        HeadlessChrome
                      </span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        10 hits
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full w-[8%] rounded-full bg-slate-400 dark:bg-slate-500" />
                    </div>
                  </li>
                  <li>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        WebDriver
                      </span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        2 hits
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full w-[2%] rounded-full bg-slate-300 dark:bg-slate-600" />
                    </div>
                  </li>
                </ul>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 lg:col-span-7 min-w-0 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">
                  Real human readers captured in the same window
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Attributed from <code className="font-mono">google.com</code>,{" "}
                  <code className="font-mono">t.co</code> (X), and{" "}
                  <code className="font-mono">aocr.org</code>.
                </p>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-900/8 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2.5 pr-4">Location</th>
                        <th className="py-2.5 pr-4">Source</th>
                        <th className="py-2.5 pr-4">Read Depth</th>
                        <th className="py-2.5">Device</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/6 dark:divide-slate-800/70">
                      {REAL_READER_SESSIONS.map((session) => (
                        <tr key={session.location}>
                          <td className="whitespace-nowrap py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                            {session.location}
                          </td>
                          <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                            {session.source}
                          </td>
                          <td className="whitespace-nowrap py-3 pr-4 text-xs text-teal-800 dark:text-teal-300">
                            {session.engagement}
                          </td>
                          <td className="whitespace-nowrap py-3 text-xs text-slate-500 dark:text-slate-400">
                            {session.device}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How Human Verification Works */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                How Filtering Works
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Three layers between you and fake traffic
              </h2>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <span className="font-mono text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                  01
                </span>
                <h3 className="mt-2 text-lg font-semibold">
                  0-100 Human Score
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  TrueTraffic inspects user agents, automation signatures
                  (HeadlessChrome, WebDriver, AI indexers), and session timing
                  to score every visit from 0 to 100 before triggering alerts.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <span className="font-mono text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                  02
                </span>
                <h3 className="mt-2 text-lg font-semibold">
                  human_verified Dwell Check
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Our cookieless{" "}
                  <code className="font-mono text-xs">/s.js</code> script (
                  <strong className="font-medium text-slate-900 dark:text-slate-100">
                    ~3.4 KB gzipped / 12.2 KB raw
                  </strong>
                  ) waits for 3 seconds of visible tab dwell or real scroll,
                  pointer, touch, or key interaction before marking a session{" "}
                  <code className="font-mono text-xs">human_verified</code>.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <span className="font-mono text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                  03
                </span>
                <h3 className="mt-2 text-lg font-semibold">
                  First-Touch Attribution &amp; Silent Logs
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Real humans keep their original UTM parameters and referrer
                  for clean attribution. Automated crawlers go quietly into{" "}
                  <code className="font-mono text-xs">crawler_events</code> so
                  you can study AI visibility without waking up to bot buzzes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Major Bots & AI Crawlers */}
        <section className="border-b border-slate-900/8 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                Bot Directory
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                AI crawlers &amp; search bots TrueTraffic tracks
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Whether you want to know if ChatGPT is citing your docs or why
                Meta hit every page at 3 AM, TrueTraffic identifies the crawler
                clearly.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRACKED_CRAWLERS.map((bot) => (
                <div
                  key={bot.name}
                  className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {bot.owner}
                  </p>
                  <h3 className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {bot.name}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {bot.purpose}
                  </p>
                  <p className="mt-3 border-t border-slate-900/6 pt-2.5 text-[11px] font-medium text-teal-800 dark:border-slate-800 dark:text-teal-300">
                    {bot.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pairing with robots.ts & llms.txt */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6 min-w-0">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                  AEO &amp; GEO Readiness
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Built to pair with robots.ts and llms.txt
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Good discoverability means welcoming AI search crawlers on
                  your public pages while keeping private dashboards closed. On
                  TrueTraffic itself,{" "}
                  <code className="font-mono text-xs">app/robots.ts</code>{" "}
                  explicitly invites search and AI answer bots to read our pages
                  alongside{" "}
                  <a
                    href="/llms.txt"
                    className="font-medium text-[#0d9488] hover:underline dark:text-[#2dd4bf]"
                  >
                    /llms.txt
                  </a>{" "}
                  and{" "}
                  <a
                    href="/llms-full.txt"
                    className="font-medium text-[#0d9488] hover:underline dark:text-[#2dd4bf]"
                  >
                    /llms-full.txt
                  </a>
                  .
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                  <li>
                    <strong className="font-medium text-slate-900 dark:text-slate-100">
                      /llms.txt
                    </strong>{" "}
                    gives AI assistants a concise map of your product, pricing,
                    and key URLs.
                  </li>
                  <li>
                    <strong className="font-medium text-slate-900 dark:text-slate-100">
                      /llms-full.txt
                    </strong>{" "}
                    holds the complete technical spec, including all 8 MCP tools
                    and verified metrics.
                  </li>
                  <li>
                    <strong className="font-medium text-slate-900 dark:text-slate-100">
                      crawler_events
                    </strong>{" "}
                    confirms which bots actually showed up and which pages they
                    indexed.
                  </li>
                </ul>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 lg:col-span-6 min-w-0 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                  app/robots.ts (excerpt)
                </p>
                <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                  <code>{ROBOTS_EXCERPT}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="border-b border-slate-900/8 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Starter
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  $0{" "}
                  <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                    / ₦0 mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Includes AI crawler detection, silent AEO logging, 5 smart
                  links, 1,000 human events/mo, 7-day history, and Telegram or
                  Discord alerts.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0d9488] bg-white p-6 dark:border-[#2dd4bf] dark:bg-slate-900/80">
                <p className="font-mono text-xs uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                  Pro
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  $5{" "}
                  <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                    / ₦5,000 mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Unlimited smart links, 50,000 human events/mo, full AEO sweep
                  analytics, quiet hours, CSV/JSON export, MCP API keys, and
                  1-year retention.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-8 space-y-4">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA & Cross-links */}
        <section>
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-8 sm:p-10 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  See real readers clearly, silence the bot noise
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Start on the free Starter tier today with one{" "}
                  <code className="font-mono text-xs">~3.4 KB gzipped</code>{" "}
                  script tag, or explore how TrueTraffic connects to AI tools via
                  MCP.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-[#2dd4bf] dark:text-slate-950 dark:hover:bg-teal-300"
                >
                  Start Free
                </Link>
                <Link
                  href="/mcp"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  MCP Server
                </Link>
                <Link
                  href="/vs/posthog"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  vs PostHog
                </Link>
                <Link
                  href="/vs/bitly"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  vs Bitly
                </Link>
                <a
                  href="/llms.txt"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  llms.txt
                </a>
                <a
                  href="/llms-full.txt"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  llms-full.txt
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
