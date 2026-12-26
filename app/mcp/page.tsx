import type { Metadata } from "next";
import Link from "next/link";
import { CopyAgentPromptButton } from "@/components/CopyAgentPromptButton";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/mcp`;
const MCP_ENDPOINT = `${APP_URL}/api/mcp`;

export const metadata: Metadata = {
  title: "Remote MCP Server for Link & Traffic Analytics",
  description:
    "Connect Claude, Cursor, Windsurf, or Claude Code to TrueTraffic via Streamable HTTP MCP. 8 live tools to create smart links, check human traffic, and inspect AI crawler sweeps.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic MCP Server: Manage Links & Analytics From Your AI Client",
    description:
      "Ask Claude or Cursor how your links performed this week, create branded /r/ links, and read silent AI crawler logs using 8 live JSON-RPC 2.0 tools.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic Remote MCP Server with 8 Live Analytics Tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Remote MCP Server for Link & Traffic Analytics",
    description:
      "Connect Claude Desktop, Claude Code, Cursor, or Windsurf to TrueTraffic using 8 live MCP tools over Streamable HTTP.",
    images: ["/og-image.png?v=2"],
  },
};

const MCP_TOOLS = [
  {
    name: "list_links",
    category: "Smart Links",
    summary: "List all Smart Links in your workspace with verified human click counts.",
    prompt: "Show all my TrueTraffic links and which one drove the most real clicks.",
  },
  {
    name: "create_link",
    category: "Smart Links",
    summary: "Create a branded /r/<slug> link with destination URL, source tag, and optional alert toggle.",
    prompt: "Create /r/weekend-drop pointing to https://example.com/drop tagged whatsapp with alerts on.",
  },
  {
    name: "update_link",
    category: "Smart Links",
    summary: "Edit an existing link's slug, destination URL, source tag, or alert preference.",
    prompt: "Point /r/weekend-drop to our new page and mute alerts for now.",
  },
  {
    name: "delete_link",
    category: "Smart Links",
    summary: "Delete a Smart Link cleanly by slug or UUID.",
    prompt: "Delete the old promo-october link.",
  },
  {
    name: "get_link_stats",
    category: "Smart Links",
    summary: "Pull click totals, conversions, and top referrers for one specific Smart Link.",
    prompt: "How did /r/weekend-drop perform over the last 30 days?",
  },
  {
    name: "get_stats",
    category: "Human Analytics",
    summary: "Workspace rollup: real human visitors, events, bots filtered, top sources, and top pages.",
    prompt: "Give me my real visitors, top sources, and filtered bots this week.",
  },
  {
    name: "get_ai_crawler_stats",
    category: "AEO / Crawlers",
    summary: "Silent AI crawler breakdown across Meta, OpenAI, Claude, Perplexity, and headless tools.",
    prompt: "Which AI crawlers hit my site in the last 7 days?",
  },
  {
    name: "get_recent_timelines",
    category: "Human Analytics",
    summary: "Recent plain-English visitor stories stitched across clicks, scrolls, and dwell time.",
    prompt: "Show the last 10 real visits from LinkedIn and how far they scrolled.",
  },
];

const CURSOR_CONFIG = `{
  "mcpServers": {
    "truetraffic": {
      "url": "https://truetraffic.damisile.name.ng/api/mcp",
      "headers": {
        "Authorization": "Bearer lt_live_YOUR_API_KEY"
      }
    }
  }
}`;

const CLAUDE_CODE_CMD = `claude mcp add --transport http truetraffic https://truetraffic.damisile.name.ng/api/mcp \\
  --header "Authorization: Bearer lt_live_YOUR_API_KEY"`;

const SDK_NEXT_CONFIG = `import { withTrueTrafficRewrites } from "@truetraffic/sdk/next";

export default {
  async rewrites() {
    return [...withTrueTrafficRewrites("https://truetraffic.damisile.name.ng")];
  },
};`;

const FAQS = [
  {
    q: "Do I need to be a developer to use TrueTraffic MCP?",
    a: "No. Paste your API key into Claude Desktop, Cursor, or Windsurf once, then ask plain-English questions about your links, real visitors, or AI crawlers without opening a dashboard.",
  },
  {
    q: "What protocol and auth does /api/mcp use?",
    a: "Streamable HTTP JSON-RPC 2.0 (protocol 2024-11-05, truetraffic-mcp v1.1.0) authenticated with a personal Bearer key (lt_live_...), rate-limited to 60 requests per minute per IP and per key.",
  },
  {
    q: "Which plan includes MCP API keys?",
    a: "Starter ($0 / ₦0) gives you 10 links and 5,000 events/mo. Personal MCP API keys start on Creator ($5 / ₦5,000 mo) and are included on Growth Pro ($12) and Scale ($29).",
  },
  {
    q: "Where do I install the companion SDK?",
    a: "It is published on npm as @truetraffic/sdk v0.1.0 with track() and the withTrueTrafficRewrites Next.js helper.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "MCP Server", item: PAGE_URL },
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

export default function McpPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/mcp" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link href="/" className="hover:text-[#111827] dark:hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#111827] dark:text-white">Developers &amp; MCP</span>
            </nav>

            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              Ask your AI assistant what happened after the click.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Connect Cursor, Claude Desktop, Claude Code, or Windsurf to
              TrueTraffic&apos;s live MCP server. Create short links, check real
              human timelines, and inspect AI crawler logs from one chat.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/signup?plan=creator"
                className="inline-flex h-12 items-center rounded-full bg-[#111827] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                Get an API key
              </Link>
              <a
                href="#tools"
                className="inline-flex h-12 items-center rounded-full border border-black/12 bg-white px-7 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              >
                See all 8 tools
              </a>
              <CopyAgentPromptButton
                scriptUrl={`${APP_URL}/s.js`}
                label="Copy AI setup prompt"
                className="inline-flex h-12 items-center rounded-full border border-black/12 bg-white px-6 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              />
            </div>

            <div className="mt-14 grid gap-8 border-t border-black/8 pt-8 sm:grid-cols-3 dark:border-white/10">
              <div className="min-w-0">
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Endpoint</p>
                <p className="mt-1 break-all font-mono text-xs font-medium text-[#111827] dark:text-white">
                  {MCP_ENDPOINT}
                </p>
              </div>
              <div>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Protocol</p>
                <p className="mt-1 text-sm font-semibold text-[#111827] dark:text-white">
                  Streamable HTTP JSON-RPC 2.0
                </p>
              </div>
              <div>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Rate limit</p>
                <p className="mt-1 text-sm font-semibold text-[#111827] dark:text-white">
                  60 req / min per IP &amp; key
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Configs */}
        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Connect in 60 seconds
            </h2>
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="min-w-0 overflow-hidden rounded-3xl border border-black/8 bg-[#12151A] text-neutral-100 dark:border-white/10 dark:bg-[#13161B]">
                <div className="border-b border-white/10 px-6 py-4 text-sm font-medium text-neutral-300">
                  Cursor / Windsurf (`mcp.json`)
                </div>
                <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-6">
                  <code>{CURSOR_CONFIG}</code>
                </pre>
              </div>

              <div className="min-w-0 overflow-hidden rounded-3xl border border-black/8 bg-[#12151A] text-neutral-100 dark:border-white/10 dark:bg-[#13161B]">
                <div className="border-b border-white/10 px-6 py-4 text-sm font-medium text-neutral-300">
                  Claude Code CLI
                </div>
                <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-6">
                  <code>{CLAUDE_CODE_CMD}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* 8 Tools */}
        <section id="tools" className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
                All 8 live MCP tools
              </h2>
              <a
                href="/llms-full.txt"
                className="text-sm font-medium text-[#0F766E] underline decoration-[#0F766E]/30 underline-offset-4 hover:decoration-[#0F766E] dark:text-teal-400"
              >
                Full parameter spec (/llms-full.txt)
              </a>
            </div>

            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {MCP_TOOLS.map((tool) => (
                <article
                  key={tool.name}
                  id={`tool-${tool.name}`}
                  className="min-w-0 border-t border-black/10 pt-5 dark:border-white/12"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-mono text-[15px] font-semibold text-[#111827] dark:text-white">
                      {tool.name}
                    </h3>
                    <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      {tool.category}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {tool.summary}
                  </p>
                  <p className="mt-2.5 text-sm italic text-[#6B7280] dark:text-[#9CA3AF]">
                    &ldquo;{tool.prompt}&rdquo;
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* npm SDK */}
        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
                @truetraffic/sdk on npm
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                Published as <code className="font-mono text-sm">@truetraffic/sdk</code>{" "}
                (<code className="font-mono text-sm">v0.1.0</code>). Proxy{" "}
                <code className="font-mono text-sm">/s.js</code> and{" "}
                <code className="font-mono text-sm">/ingest</code> through your
                own Next.js domain so ad blockers stay out of the way.
              </p>
              <a
                href="https://www.npmjs.com/package/@truetraffic/sdk"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block text-sm font-medium text-[#0F766E] underline decoration-[#0F766E]/30 underline-offset-4 hover:decoration-[#0F766E] dark:text-teal-400"
              >
                View package on npm
              </a>
            </div>
            <div className="min-w-0 overflow-hidden rounded-3xl border border-black/8 bg-[#12151A] text-neutral-100 lg:col-span-7 dark:border-white/10 dark:bg-[#13161B]">
              <div className="border-b border-white/10 px-6 py-4 text-sm font-medium text-neutral-300">
                next.config.ts
              </div>
              <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-6">
                <code>{SDK_NEXT_CONFIG}</code>
              </pre>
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
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
