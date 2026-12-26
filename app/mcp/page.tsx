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

type ToolParam = {
  name: string;
  type: string;
  required: boolean;
  details: string;
};

type McpToolDoc = {
  name: string;
  category: "Smart Links" | "Human Analytics" | "AEO / AI Crawlers";
  summary: string;
  examplePrompt: string;
  params: ToolParam[];
};

const MCP_TOOLS: McpToolDoc[] = [
  {
    name: "list_links",
    category: "Smart Links",
    summary:
      "List all Smart Links in the authenticated TrueTraffic workspace with human click counts.",
    examplePrompt:
      "Show me all my TrueTraffic short links and which one has the most real human clicks.",
    params: [],
  },
  {
    name: "create_link",
    category: "Smart Links",
    summary:
      "Create a new branded Smart Link (/r/<slug>) that tracks clicks, edge location, and stitches visitor sessions.",
    examplePrompt:
      "Create a TrueTraffic link at /r/shop-drop pointing to https://example.com/drop tagged instagram with click alerts turned on.",
    params: [
      {
        name: "slug",
        type: "string",
        required: true,
        details:
          "Short link ending (letters, numbers, hyphens, underscores). Example: 'shop-drop'.",
      },
      {
        name: "destination_url",
        type: "string",
        required: true,
        details: "Full destination URL starting with http:// or https://.",
      },
      {
        name: "source_tag",
        type: "string",
        required: true,
        details:
          "Label for where the link is shared (e.g. 'instagram', 'whatsapp', 'linkedin', 'email').",
      },
      {
        name: "notify_on_click",
        type: "boolean",
        required: false,
        details:
          "Default false. Send Telegram or Discord alerts when a real human clicks this link.",
      },
    ],
  },
  {
    name: "update_link",
    category: "Smart Links",
    summary:
      "Update an existing Smart Link's slug, destination URL, source tag, or alert setting.",
    examplePrompt:
      "Update my shop-drop link to send people to https://example.com/new-drop and mute click alerts for now.",
    params: [
      {
        name: "id",
        type: "string",
        required: false,
        details: "UUID of the link to update (provide id or current_slug).",
      },
      {
        name: "current_slug",
        type: "string",
        required: false,
        details: "Current slug of the link to update (if id is not provided).",
      },
      {
        name: "slug",
        type: "string",
        required: false,
        details: "New slug for the link.",
      },
      {
        name: "destination_url",
        type: "string",
        required: false,
        details: "New destination URL starting with http:// or https://.",
      },
      {
        name: "source_tag",
        type: "string",
        required: false,
        details: "New attribution source tag.",
      },
      {
        name: "notify_on_click",
        type: "boolean",
        required: false,
        details: "Whether to send alerts when a human clicks this link.",
      },
    ],
  },
  {
    name: "delete_link",
    category: "Smart Links",
    summary: "Delete a Smart Link by its slug or UUID.",
    examplePrompt: "Delete the old TrueTraffic slug promo-october.",
    params: [
      {
        name: "slug",
        type: "string",
        required: false,
        details:
          "Slug of the link to delete, e.g. 'shop-drop' (provide slug or id).",
      },
      {
        name: "id",
        type: "string",
        required: false,
        details: "UUID of the link to delete.",
      },
    ],
  },
  {
    name: "get_link_stats",
    category: "Smart Links",
    summary:
      "Get detailed click, conversion, and top referrer breakdown for a single Smart Link.",
    examplePrompt:
      "How did my /r/shop-drop link perform over the last 30 days? Which referrers drove the most clicks?",
    params: [
      {
        name: "id",
        type: "string",
        required: false,
        details: "UUID of the Smart Link (provide id or slug).",
      },
      {
        name: "slug",
        type: "string",
        required: false,
        details: "Slug of the Smart Link.",
      },
      {
        name: "range",
        type: '"24h" | "7d" | "30d" | "all"',
        required: false,
        details: 'Optional time range filter. Default "30d".',
      },
    ],
  },
  {
    name: "get_stats",
    category: "Human Analytics",
    summary:
      "Get summary analytics for the workspace: human visitors, human events, bots filtered, top sources, and top pages.",
    examplePrompt:
      "How did my links and pages do this week? Give me real visitors, top sources, and how many bots were filtered.",
    params: [
      {
        name: "range",
        type: '"24h" | "7d" | "30d" | "all"',
        required: false,
        details: 'Optional time range filter. Default "7d".',
      },
    ],
  },
  {
    name: "get_ai_crawler_stats",
    category: "AEO / AI Crawlers",
    summary:
      "Get AI crawler & AEO/GEO analytics (Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, search engines, social previews) logged silently without triggering alerts.",
    examplePrompt:
      "Which AI crawlers hit my site in the last 7 days, and did any bot sweep all my pages?",
    params: [
      {
        name: "range",
        type: '"24h" | "7d" | "30d" | "all"',
        required: false,
        details: 'Optional time range filter. Default "7d".',
      },
    ],
  },
  {
    name: "get_recent_timelines",
    category: "Human Analytics",
    summary:
      "Get recent compact, plain-English visitor session timelines stitched across Smart Link clicks and on-page behavior.",
    examplePrompt:
      "Show me the last 10 real visitor timelines from X or LinkedIn and tell me how far they scrolled.",
    params: [
      {
        name: "limit",
        type: "number",
        required: false,
        details: "Maximum number of sessions to return (1-25). Default 10.",
      },
      {
        name: "source",
        type: "string",
        required: false,
        details:
          "Optional source filter (e.g. 'instagram', 'linkedin', 'chatgpt').",
      },
      {
        name: "range",
        type: '"24h" | "7d" | "30d" | "all"',
        required: false,
        details: 'Optional time range filter. Default "7d".',
      },
    ],
  },
];

const PLAIN_ENGLISH_PROMPTS = [
  {
    persona: "Creator / Affiliate",
    prompt: "How did my bio links do this week compared to last 30 days?",
    tool: "get_stats + get_link_stats",
  },
  {
    persona: "Store Owner",
    prompt:
      "Make a short link /r/weekend-sale for my store drop, tag it whatsapp, and ping my Telegram when real buyers click.",
    tool: "create_link",
  },
  {
    persona: "Founder / Freelancer",
    prompt:
      "Did any real people from LinkedIn read my case study today, and how far down the page did they scroll?",
    tool: "get_recent_timelines",
  },
  {
    persona: "SEO & AI Builder",
    prompt:
      "List every AI crawler that visited in the last 7 days without counting them as human traffic.",
    tool: "get_ai_crawler_stats",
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

const CLAUDE_CODE_CMD = `claude mcp add --transport http linktrail https://truetraffic.damisile.name.ng/api/mcp \\
  --header "Authorization: Bearer lt_live_YOUR_API_KEY"`;

const CLAUDE_DESKTOP_CONFIG = `{
  "mcpServers": {
    "truetraffic": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://truetraffic.damisile.name.ng/api/mcp",
        "--header",
        "Authorization: Bearer lt_live_YOUR_API_KEY"
      ]
    }
  }
}`;

const SDK_NEXT_CONFIG = `import { withTrueTrafficRewrites } from "@truetraffic/sdk/next";

export default {
  async rewrites() {
    return [...withTrueTrafficRewrites("https://truetraffic.damisile.name.ng")];
  },
};`;

const SDK_TRACK_EXAMPLE = `import { track } from "@truetraffic/sdk";

track("checkout_start", { plan: "pro", currency: "USD" });`;

const CURL_EXAMPLE = `curl -sS -X POST https://truetraffic.damisile.name.ng/api/mcp \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer lt_live_YOUR_API_KEY" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "get_stats",
      "arguments": { "range": "7d" }
    }
  }'`;

const FAQS = [
  {
    q: "Do I need to be a developer to use TrueTraffic MCP?",
    a: "No. Once you paste your TrueTraffic API key into Claude Desktop, Cursor, or Windsurf once, you can ask plain-English questions like 'how did my links do this week?' or 'create a short link for my weekend sale' without touching a dashboard or writing code.",
  },
  {
    q: "What protocol and authentication does the TrueTraffic MCP server use?",
    a: "TrueTraffic runs a remote Streamable HTTP MCP server (truetraffic-mcp v1.1.0) at https://truetraffic.damisile.name.ng/api/mcp using JSON-RPC 2.0 and protocol version 2024-11-05. Requests authenticate with a Bearer token (lt_live_...) and are rate-limited to 60 requests per minute per IP and per key.",
  },
  {
    q: "How many MCP tools are available?",
    a: "There are 8 live tools: list_links, create_link, update_link, delete_link, get_link_stats, get_stats, get_ai_crawler_stats, and get_recent_timelines.",
  },
  {
    q: "Which TrueTraffic plan includes MCP API keys?",
    a: "The Free Starter plan ($0 / ₦0 mo) includes 5 smart links, 1,000 human events per month, and AI crawler logging. Personal MCP API keys (/api/mcp) are included on TrueTraffic Pro ($5 / ₦5,000 mo), along with unlimited smart links and 50,000 human events per month.",
  },
  {
    q: "How does @truetraffic/sdk work alongside the MCP server?",
    a: "The MCP server lets AI assistants read analytics and manage links, while @truetraffic/sdk (v0.1.0) helps Next.js and TypeScript apps proxy the ~3.4 KB gzipped /s.js script first-party via withTrueTrafficRewrites from @truetraffic/sdk/next and send custom events with track().",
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
          name: "MCP Server",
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

const CATEGORY_STYLES: Record<McpToolDoc["category"], string> = {
  "Smart Links":
    "bg-teal-50 text-teal-800 border-teal-200/80 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70",
  "Human Analytics":
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700",
  "AEO / AI Crawlers":
    "bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70",
};

export default function McpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafaf9] text-slate-900 dark:bg-[#090d16] dark:text-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/mcp" />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-600/20 bg-teal-50/80 px-3 py-1 font-mono text-[11px] font-medium text-teal-800 dark:border-teal-400/25 dark:bg-teal-950/50 dark:text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0d9488] dark:bg-[#2dd4bf]" />
                truetraffic-mcp v1.1.0 · Protocol 2024-11-05 · 8 Live Tools
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50">
                Ask your AI assistant how your links performed today
              </h1>

              <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-400">
                TrueTraffic ships with a live remote MCP server at{" "}
                <code className="rounded bg-slate-900/6 px-1.5 py-0.5 font-mono text-sm text-slate-900 dark:bg-slate-800 dark:text-teal-300">
                  /api/mcp
                </code>
                . Store owners, creators, and affiliates can check clicks in
                plain English inside Claude. Developers and AI builders can
                create links, audit human timelines, and inspect AI crawler
                sweeps right inside Cursor, Windsurf, or Claude Code.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup?plan=pro"
                  className="inline-flex h-11 items-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-[#2dd4bf] dark:text-slate-950 dark:hover:bg-teal-300"
                >
                  Get an MCP API Key (Pro)
                </Link>
                <a
                  href="#tools"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Browse All 8 Tools
                </a>
                <CopyAgentPromptButton
                  scriptUrl={`${APP_URL}/s.js`}
                  label="Copy Embed AI Prompt"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                />
              </div>
            </div>

            {/* Connection Specs Bar */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Endpoint
                </p>
                <p className="mt-2 break-all font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                  {MCP_ENDPOINT}
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Transport &amp; Protocol
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Streamable HTTP JSON-RPC 2.0
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  MCP 2024-11-05 · truetraffic-mcp 1.1.0
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Authentication
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Bearer Token
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  Authorization: Bearer lt_live_...
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Rate Limits
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  60 req / min
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Per IP and per API key
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Plain-English Prompts (Non-dev friendly) */}
        <section className="border-b border-slate-900/8 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                Built for humans first
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                No dashboards to dig through
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Whether you run a Shopify drop, share affiliate links on X, or
                ship SaaS from Cursor, connecting TrueTraffic turns your analytics
                into a quick conversation.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {PLAIN_ENGLISH_PROMPTS.map((item) => (
                <div
                  key={item.persona}
                  className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {item.persona}
                    </span>
                    <code className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                      {item.tool}
                    </code>
                  </div>
                  <p className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                    &ldquo;{item.prompt}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* All 8 Live Tools */}
        <section
          id="tools"
          className="border-b border-slate-900/8 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                  Tool Reference
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  All 8 live MCP tools
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Every tool below runs against your live TrueTraffic workspace
                  with strict parameter validation and your personal API key
                  scope.
                </p>
              </div>
              <a
                href="/llms-full.txt"
                className="text-sm font-medium text-[#0d9488] hover:underline dark:text-[#2dd4bf]"
              >
                Read machine-readable spec (/llms-full.txt) &rarr;
              </a>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {MCP_TOOLS.map((tool) => (
                <article
                  key={tool.name}
                  id={`tool-${tool.name}`}
                  className="flex flex-col rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-mono text-base font-semibold text-slate-900 dark:text-slate-50">
                      {tool.name}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_STYLES[tool.category]}`}
                    >
                      {tool.category}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {tool.summary}
                  </p>

                  <div className="mt-4 rounded-xl border border-slate-900/8 bg-[#fafaf9] p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Try asking
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-700 dark:text-slate-300">
                      &ldquo;{tool.examplePrompt}&rdquo;
                    </p>
                  </div>

                  <div className="mt-4 flex-1">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Parameters
                    </p>
                    {tool.params.length === 0 ? (
                      <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                        None (takes an empty object {"{}"})
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2.5">
                        {tool.params.map((param) => (
                          <li
                            key={param.name}
                            className="border-t border-slate-900/6 pt-2.5 first:border-t-0 first:pt-0 dark:border-slate-800/80"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <code className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {param.name}
                              </code>
                              <code className="font-mono text-[11px] text-[#0d9488] dark:text-[#2dd4bf]">
                                {param.type}
                              </code>
                              <span
                                className={
                                  param.required
                                    ? "rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-white dark:bg-slate-700"
                                    : "rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                                }
                              >
                                {param.required ? "required" : "optional"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                              {param.details}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Client Setup Snippets */}
        <section
          id="setup"
          className="border-b border-slate-900/8 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/40"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                Connect in 60 seconds
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Client configuration snippets
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Create a personal API key (starts with{" "}
                <code className="rounded bg-slate-900/6 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  lt_live_
                </code>
                ) in your TrueTraffic dashboard Settings tab, then paste one of
                the configs below.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">
                  Cursor &amp; Windsurf
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Add to{" "}
                  <code className="font-mono">~/.cursor/mcp.json</code> or
                  Windsurf&apos;s MCP config.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                  <code>{CURSOR_CONFIG}</code>
                </pre>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">Claude Desktop</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Bridge Streamable HTTP into{" "}
                  <code className="font-mono">claude_desktop_config.json</code>{" "}
                  using <code className="font-mono">mcp-remote</code>.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                  <code>{CLAUDE_DESKTOP_CONFIG}</code>
                </pre>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">Claude Code CLI</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Register the remote HTTP server in one terminal command.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                  <code>{CLAUDE_CODE_CMD}</code>
                </pre>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <h3 className="text-base font-semibold">
                  Direct JSON-RPC 2.0 (cURL)
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Test your key directly against{" "}
                  <code className="font-mono">/api/mcp</code>. GET returns
                  server discovery JSON.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                  <code>{CURL_EXAMPLE}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Companion SDK */}
        <section className="border-b border-slate-900/8 dark:border-slate-800/80">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 min-w-0">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                  Companion Package
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  @truetraffic/sdk v0.1.0
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Pair the MCP server with{" "}
                  <code className="rounded bg-slate-900/6 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                    @truetraffic/sdk
                  </code>{" "}
                  to proxy the{" "}
                  <strong className="font-medium text-slate-900 dark:text-slate-100">
                    ~3.4 KB gzipped (12.2 KB raw)
                  </strong>{" "}
                  script through your own domain so ad blockers never drop
                  legitimate human sessions.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>
                    <code className="font-mono text-xs text-slate-900 dark:text-slate-200">
                      @truetraffic/sdk/next
                    </code>{" "}
                    exports{" "}
                    <code className="font-mono text-xs">
                      withTrueTrafficRewrites
                    </code>{" "}
                    to proxy <code className="font-mono text-xs">/s.js</code> and{" "}
                    <code className="font-mono text-xs">/ingest</code>.
                  </li>
                  <li>
                    <code className="font-mono text-xs text-slate-900 dark:text-slate-200">
                      @truetraffic/sdk
                    </code>{" "}
                    exports SSR-safe{" "}
                    <code className="font-mono text-xs">track()</code>,{" "}
                    <code className="font-mono text-xs">getSessionId()</code>,
                    and <code className="font-mono text-xs">getScriptSrc()</code>.
                  </li>
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/ai-crawler-tracking"
                    className="text-sm font-medium text-[#0d9488] hover:underline dark:text-[#2dd4bf]"
                  >
                    See how AI crawler filtering works &rarr;
                  </Link>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7 min-w-0">
                <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    next.config.ts
                  </p>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                    <code>{SDK_NEXT_CONFIG}</code>
                  </pre>
                </div>
                <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    Custom event tracking
                  </p>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
                    <code>{SDK_TRACK_EXAMPLE}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Note */}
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
                  5 smart links, 1,000 human events/mo, silent AI crawler log,
                  and Telegram or Discord alerts. Great for testing TrueTraffic on
                  your main bio or landing page.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0d9488] bg-white p-6 dark:border-[#2dd4bf] dark:bg-slate-900/80">
                <p className="font-mono text-xs uppercase tracking-wider text-[#0d9488] dark:text-[#2dd4bf]">
                  Pro · Includes MCP API Keys
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  $5{" "}
                  <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                    / ₦5,000 mo
                  </span>
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Unlimited smart links, 50,000 human events/mo, personal MCP
                  API keys for all 8 tools at <code className="font-mono text-xs">/api/mcp</code>,
                  full AEO sweep analytics, and 1-year retention.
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
                  Ready to connect TrueTraffic to your AI workflow?
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Start free in under a minute, or compare how TrueTraffic stacks
                  up against heavier product analytics and basic link
                  shorteners.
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
                  href="/ai-crawler-tracking"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  AI Crawler Tracking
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
