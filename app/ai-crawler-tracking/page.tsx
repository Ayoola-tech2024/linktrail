import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/ai-crawler-tracking`;

export const metadata: Metadata = {
  title: "AI Crawler Tracking & Bot-Free Human Analytics",
  description:
    "Separate real human readers from AI crawlers and headless bots. TrueTraffic silently logs GPTBot, ClaudeBot, PerplexityBot, and Meta-ExternalAgent with zero false alerts.",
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
  { location: "Mühlacker, DE", source: "google.com", depth: "1m 43s · 100% scroll", device: "Desktop" },
  { location: "Bengaluru, IN", source: "google.com", depth: "1m 22s · 100% scroll", device: "Desktop" },
  { location: "Singapore, SG", source: "aocr.org", depth: "59s · 100% scroll", device: "Desktop" },
  { location: "Liangxiang, CN", source: "google.com", depth: "43s · 100% scroll", device: "Desktop" },
  { location: "Lagos, NG", source: "t.co & google.com", depth: "24s & 20s", device: "Mobile" },
];

const TRACKED_CRAWLERS = [
  { name: "OAI-SearchBot", owner: "OpenAI", purpose: "Indexes pages for ChatGPT Search answers." },
  { name: "ChatGPT-User", owner: "OpenAI", purpose: "Fetches a live URL when someone asks ChatGPT to read it." },
  { name: "PerplexityBot", owner: "Perplexity", purpose: "Crawls content for Perplexity citations." },
  { name: "ClaudeBot", owner: "Anthropic", purpose: "Reads public pages for Claude retrieval." },
  { name: "Applebot-Extended", owner: "Apple", purpose: "Supports Apple Intelligence web discovery." },
  { name: "Meta-ExternalAgent", owner: "Meta", purpose: "Automated sweeps across pages for Meta AI." },
  { name: "Googlebot", owner: "Google", purpose: "Classic search and AI Overviews indexing." },
  { name: "Bingbot", owner: "Microsoft", purpose: "Powers Bing search and Copilot grounding." },
];

const FAQS = [
  {
    q: "Why did my analytics spike with zero sales or replies?",
    a: "Most sudden spikes come from link-preview fetchers, headless browsers, or AI indexers sweeping your site. Standard trackers count them as visitors. TrueTraffic files them quietly in their own log so your human stats and alerts stay clean.",
  },
  {
    q: "How does TrueTraffic tell a real human from a bot?",
    a: "It checks known bot signatures, automation markers like HeadlessChrome or WebDriver, and waits for real human engagement (scrolling, tapping, moving a mouse, or keeping a visible tab open for 3+ seconds) before firing an alert.",
  },
  {
    q: "Should I block AI crawlers or let them read my site?",
    a: "For most stores, creators, and SaaS teams, blocking AI search crawlers hurts discovery inside ChatGPT, Perplexity, and Claude. Welcome them publicly and log their hits quietly instead of mixing them with real visitors.",
  },
  {
    q: "Can I check my AI crawler logs inside Claude or Cursor?",
    a: "Yes. Creator ($5 / ₦5,000 mo) and above include personal API keys for /api/mcp so you can ask Claude or Cursor which AI crawlers visited this week.",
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
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default function AiCrawlerTrackingPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/ai-crawler-tracking" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link href="/" className="hover:text-[#111827] dark:hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#111827] dark:text-white">AI Crawler Tracking</span>
            </nav>

            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              Track AI crawlers without buzzing your phone.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Ever seen a sudden traffic jump with zero real replies? Most tools
              mix human buyers with Meta, OpenAI, and headless bots. TrueTraffic
              separates real readers from automated sweeps so you keep both
              signals clean.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center rounded-full bg-[#111827] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                Start free
              </Link>
              <Link
                href="/ai-visibility"
                className="inline-flex h-12 items-center rounded-full border border-black/12 bg-white px-7 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              >
                Run free AI visibility check
              </Link>
            </div>
          </div>
        </section>

        {/* Live Proof Numbers */}
        <section className="border-y border-black/[0.06] px-5 py-16 sm:px-8 sm:py-20 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <div className="grid grid-cols-2 gap-y-10 sm:grid-cols-4 sm:gap-8">
              <div>
                <p className="font-display text-4xl font-semibold sm:text-5xl">52</p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">Real visitors (7d)</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold sm:text-5xl">275</p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">Verified events</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold sm:text-5xl">132</p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">Bots logged quietly</p>
              </div>
              <div>
                <p className="font-display text-4xl font-semibold text-[#0F766E] sm:text-5xl dark:text-teal-400">
                  0
                </p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">False phone alerts</p>
              </div>
            </div>
            <p className="mt-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Dec 19 to 21, 2026 live run: 120 meta-webindexer hits (swept all
              20 pages evenly), 10 HeadlessChrome, and 2 WebDriver hits stayed
              silent while real readers came through cleanly.
            </p>
          </div>
        </section>

        {/* Real Readers vs Bot Breakdown */}
        <section className="px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Real readers captured in the same week
            </h2>
            <div className="mt-8 overflow-x-auto rounded-3xl border border-black/8 bg-white dark:border-white/10 dark:bg-[#13161B]">
              <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-black/8 dark:border-white/10">
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">Location</th>
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">Source</th>
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">Engagement</th>
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">Device</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 dark:divide-white/8">
                  {REAL_READER_SESSIONS.map((s) => (
                    <tr key={s.location}>
                      <td className="px-6 py-4 font-medium text-[#111827] dark:text-white">{s.location}</td>
                      <td className="px-6 py-4 text-[#4B5563] dark:text-[#9CA3AF]">{s.source}</td>
                      <td className="px-6 py-4 font-medium text-[#0F766E] dark:text-teal-400">{s.depth}</td>
                      <td className="px-6 py-4 text-[#6B7280] dark:text-[#9CA3AF]">{s.device}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Crawler Directory */}
        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              AI crawlers we recognize automatically
            </h2>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {TRACKED_CRAWLERS.map((bot) => (
                <div key={bot.name} className="border-t border-black/10 pt-5 dark:border-white/12">
                  <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">{bot.owner}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#111827] dark:text-white">
                    {bot.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {bot.purpose}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 sm:py-24 dark:border-white/[0.07]">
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
                href="/ai-visibility"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                AI Visibility Checker
              </Link>
              <Link
                href="/mcp"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                Remote MCP Server
              </Link>
              <a
                href="/llms.txt"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                llms.txt
              </a>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
