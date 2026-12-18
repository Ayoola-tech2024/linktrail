import { CopyAgentPromptButton } from "@/components/CopyAgentPromptButton";
import { LinkTrailLogo } from "@/components/Logo";
import { SessionPreview } from "@/components/SessionPreview";
import { ThemeToggle } from "@/components/ThemeToggle";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/linktrail";
const APP_DOMAIN = "linktrail.damisile.name.ng";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Smart Redirect",
    endpoint: "GET /r/[slug]",
    description:
      "Distribute branded vanity links across GitHub, LinkedIn, resumes, and emails. LinkTrail resolves edge geolocation, filters preview crawlers, and returns an instant HTTP 307 redirect with ?__pl=<session_id>.",
  },
  {
    step: "02",
    title: "Tiny Embed Script",
    endpoint: "public/t.js (~2 KB)",
    description:
      "Drop one dependency-free script onto your site. It stores the session ID, cleans the URL bar via history.replaceState, and tracks SPA navigation, scroll depth (25–100%), active dwell time, and data-pl-event clicks.",
  },
  {
    step: "03",
    title: "Plain-English Timeline & Alerts",
    endpoint: "POST /api/event",
    description:
      "Pre-click source metadata and post-click behavior stitch into a single chronological narrative—and fire instant Telegram or Discord alerts when high-intent actions occur.",
  },
];

const CHANNELS = [
  {
    surface: "Websites You Control",
    constraint: "Full JavaScript execution allowed",
    strategy:
      "2 KB embed captures pageviews, edge geo, scroll milestones, dwell time, and outbound clicks.",
  },
  {
    surface: "Emails & Signatures",
    constraint: "Scripts blocked; 1x1 pixels cached by Apple MPP & Gmail",
    strategy:
      "Discard fragile open pixels and use deterministic Smart Links as the primary intent signal.",
  },
  {
    surface: "GitHub Profiles",
    constraint: "Markdown sanitized; assets proxied through camo",
    strategy:
      "Embed branded Smart Links in profile READMEs, project tables, and bio sections.",
  },
  {
    surface: "LinkedIn Profiles",
    constraint: "Closed sandbox; zero third-party embeds",
    strategy:
      "Place Smart Links in Featured cards, bio CTAs, posts, and direct outreach messages.",
  },
];

const ROADMAP = [
  { phase: "01", title: "Repo Setup & Env Contracts", status: "Done" },
  { phase: "02", title: "Database Schema & Indexes", status: "Done" },
  { phase: "03", title: "Smart Redirect Engine", status: "Done" },
  { phase: "04", title: "Bot Filtering & Alerts", status: "Done" },
  { phase: "05", title: "Event Ingestion API", status: "Done" },
  { phase: "06", title: "2 KB Embed Script (t.js)", status: "Done" },
  { phase: "07", title: "Auth & Security Hardening", status: "Done" },
  { phase: "08", title: "Minimalist /admin Dashboard", status: "Done" },
  { phase: "09", title: "Custom Domain & Live Integration", status: "Done" },
  { phase: "10", title: "Open-Source & SaaS Packaging", status: "Done" },
];

const COMPARISON_ROWS = [
  {
    feature: "Setup time",
    shorteners: "1 minute (link only)",
    heavy: "Hours (SDKs + UTM tags)",
    linktrail: "1 minute (link + 1 script tag)",
  },
  {
    feature: "After-the-click visibility",
    shorteners: "Stops at the redirect",
    heavy: "Disconnected from links",
    linktrail: "Stitched in one session",
  },
  {
    feature: "Reporting format",
    shorteners: "Click counter",
    heavy: "Complex charts & acronyms",
    linktrail: "Plain-English timeline",
  },
  {
    feature: "Ad-blocker & EDR safety",
    shorteners: "Link only",
    heavy: "Often blocked or flagged",
    linktrail: "Neutral /s.js + zero keylogging",
  },
  {
    feature: "Instant click & action alerts",
    shorteners: "Rare / paid tiers",
    heavy: "Complex webhooks",
    linktrail: "Built-in Telegram & Discord",
  },
];

const FAQS = [
  {
    q: "What is LinkTrail?",
    a: "LinkTrail is a smart link router and lightweight (<2 KB) behavioral tracker combined into one tool. It connects outbound clicks from your bio, store, or email to on-page scroll depth, dwell time, and button clicks in a plain-English timeline.",
  },
  {
    q: "How is LinkTrail different from Bitly or Google Analytics?",
    a: "Bitly stops counting the moment someone clicks your link, while Google Analytics and PostHog require heavy setup and don't easily tie back to individual outreach links. LinkTrail stitches both layers together automatically in under a minute.",
  },
  {
    q: "Will ad blockers or antivirus tools flag LinkTrail?",
    a: "No. LinkTrail uses neutral first-party routes (/s.js and /ingest), never captures keystrokes or form inputs, uses zero third-party cookies, and supports a 1-line first-party reverse proxy via @linktrail/sdk.",
  },
  {
    q: "Can I use LinkTrail on Shopify, WordPress, or Carrd without coding?",
    a: "Yes. Create your Smart Links in the dashboard using one-click presets, then paste a single <script> tag into your site's header—no npm, build step, or developer setup required.",
  },
  {
    q: "Does LinkTrail work on LinkedIn, GitHub, and email signatures?",
    a: "Yes. Because LinkedIn, GitHub, and email clients block scripts and proxy 1x1 tracking pixels, LinkTrail uses deterministic Smart Links on those surfaces and stitches the visitor's session the moment they land on your site.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://linktrail.damisile.name.ng/#website",
      url: "https://linktrail.damisile.name.ng",
      name: "LinkTrail",
      description:
        "Smart link routing and privacy-safe behavioral analytics with plain-English visitor timelines.",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://linktrail.damisile.name.ng/#software",
      name: "LinkTrail",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://linktrail.damisile.name.ng",
      description:
        "A lightweight smart link shortener and <2 KB website tracker that stitches outbound clicks to scroll depth, dwell time, and real-time Telegram/Discord alerts.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Branded HTTP 307 Smart Links",
        "Under 2 KB zero-dependency embed script (/s.js)",
        "Plain-English visitor session timelines",
        "Automatic preview-bot filtering",
        "Real-time Telegram and Discord alerts",
        "Ad-blocker resilient first-party proxy support",
        "Built-in Remote MCP Server (/api/mcp) for AI agents",
      ],
    },
    {
      "@type": "HowTo",
      name: "How to track link clicks and page behavior with LinkTrail",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Create a Smart Link",
          text: "Create a branded short link in your LinkTrail dashboard and share it on LinkedIn, GitHub, Instagram, or email.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Paste the <2 KB embed script",
          text: "Add <script src='https://linktrail.damisile.name.ng/s.js' defer></script> to your website or online store.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Read plain-English visitor timelines",
          text: "View stitched sessions showing source, location, scroll depth, active dwell time, and key button clicks.",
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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-[#090D16]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" id="nav-logo" aria-label="LinkTrail home">
            <LinkTrailLogo size={30} />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-400"
          >
            <a
              href="#how-it-works"
              id="nav-how-it-works"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              How it works
            </a>
            <a
              href="#channels"
              id="nav-channels"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Channels
            </a>
            <a
              href="#quickstart"
              id="nav-quickstart"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Quickstart
            </a>
            <a
              href="#roadmap"
              id="nav-roadmap"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Roadmap
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <a
              href="/login"
              id="nav-login"
              className="inline-flex h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3.5 text-sm font-medium text-slate-800 transition-all hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Sign In
            </a>
            <a
              href={GITHUB_URL}
              id="nav-github"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3.5 text-sm font-medium text-slate-800 transition-all hover:bg-slate-50 sm:inline-flex dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              GitHub
            </a>
            <a
              href="/signup"
              id="nav-get-started"
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-sm font-medium text-white transition-all hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Get Started
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="animate-fade-up font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Smart links + simple analytics
              </p>
              <h1 className="animate-fade-up-delay-1 mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1] dark:text-slate-50">
                Know what happens after someone clicks your link.
              </h1>
              <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
                Most link shorteners stop at the click. LinkTrail shows you who
                came from your bio, store, or email—how far they scrolled, how
                long they stayed, and sends you a ping when they take action.
              </p>

              <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="/signup"
                  id="hero-quickstart-cta"
                  data-pl-event="cta_quickstart"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  Create Free Account
                </a>
                <a
                  href="#quickstart"
                  id="hero-github-cta"
                  data-pl-event="cta_setup"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-all hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  See How It Works
                </a>
              </div>

              <dl className="animate-fade-up-delay-3 mt-10 grid grid-cols-3 gap-6 border-t border-slate-900/8 pt-6 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Script size
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Under 2 KB
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Setup time
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ~1 min
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Bot filtering
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Automatic
                  </dd>
                </div>
              </dl>
            </div>

            <div className="animate-fade-up-delay-2 lg:col-span-6">
              <SessionPreview />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                How it works
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Three simple pieces, zero clutter.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                No messy UTM spreadsheets, no bloated dashboards, and no broken
                email tracking pixels.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-xl border border-slate-900/10 bg-[#FAFAF9] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                        {item.step}
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {item.endpoint}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Reality Check */}
        <section
          id="channels"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Where it works
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Made for the places you actually share links.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Social apps and email clients block normal tracking scripts.
                LinkTrail handles each one without breaking your links.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-xl border border-slate-900/10 bg-white dark:border-slate-800 dark:bg-slate-900/70">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-900/8 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      <th className="px-5 py-3.5">Surface / Channel</th>
                      <th className="px-5 py-3.5">Platform Constraint</th>
                      <th className="px-5 py-3.5">LinkTrail Strategy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/8 dark:divide-slate-800">
                    {CHANNELS.map((row) => (
                      <tr
                        key={row.surface}
                        className="align-top transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900 dark:text-slate-100">
                          {row.surface}
                        </td>
                        <td className="px-5 py-4 text-slate-600 dark:text-slate-400">
                          {row.constraint}
                        </td>
                        <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                          {row.strategy}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Quickstart / Drop-in Integration */}
        <section
          id="quickstart"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Drop-In Integration
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  One script tag. Zero build-step lock-in.
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
                  Works with Next.js, static HTML, Vite, Webflow, Shopify, or
                  Carrd. Tag key buttons declaratively or call{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-teal-300">
                    window.linktrail.track()
                  </code>{" "}
                  directly.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <CopyAgentPromptButton
                    scriptUrl={`https://${APP_DOMAIN}/s.js`}
                    label="Copy Prompt for AI Agent"
                    className="inline-flex h-10 items-center rounded-lg bg-teal-600 px-4 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  />
                  <a
                    href={GITHUB_URL}
                    id="quickstart-docs-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 transition-all hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Read Setup Guide
                  </a>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-slate-400">
                      1. Drop one line into Shopify, Webflow, Carrd, or Next.js
                    </span>
                    <span className="font-mono text-[11px] text-teal-400">
                      Ad-Blocker Resilient
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{`<script src="https://${APP_DOMAIN}/s.js" defer></script>`}</code>
                  </pre>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-slate-400">
                      2. Tag store, affiliate, or portfolio actions (zero keylogging)
                    </span>
                    <span className="font-mono text-[11px] text-teal-400">
                      DOM / JS API
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{`<!-- Declarative DOM attribute (works with zero JS code) -->
<button data-pl-event="add_to_cart">Add to Cart</button>
<a href="/resume.pdf" data-pl-event="download_cv">Download CV</a>

<!-- Optional first-party proxy override -->
<script src="/s.js" data-endpoint="/ingest" defer></script>`}</code>
                  </pre>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-slate-400">
                      3. Connect AI agents via Remote MCP (Cursor / Claude / Windsurf)
                    </span>
                    <span className="font-mono text-[11px] text-teal-400">
                      MCP Server
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{`{
  "mcpServers": {
    "linktrail": {
      "url": "https://${APP_DOMAIN}/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}`}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10-Phase Build Roadmap */}
        <section
          id="roadmap"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  10-Phase Build Plan
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Built in the open, phase by phase.
                </h2>
              </div>
              <a
                href={GITHUB_URL}
                id="roadmap-github-link"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-teal-700 transition-colors hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Follow progress on GitHub →
              </a>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {ROADMAP.map((item) => {
                const isDone = item.status === "Done";
                const isNext = item.status === "Next";
                return (
                  <div
                    key={item.phase}
                    className={`rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                      isDone
                        ? "border-teal-600/30 bg-white dark:border-teal-500/30 dark:bg-slate-900/90"
                        : "border-slate-900/10 bg-white/70 dark:border-slate-800 dark:bg-slate-900/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                        Phase {item.phase}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                          isDone
                            ? "bg-teal-50 text-teal-700 dark:bg-teal-950/80 dark:text-teal-300"
                            : isNext
                              ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Comparison (SXO / AEO) */}
        <section
          id="compare"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Comparison
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Why people switch to LinkTrail.
              </h2>
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-slate-900/10 bg-[#FAFAF9] dark:border-slate-800 dark:bg-slate-900/70">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-900/8 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      <th className="px-5 py-3.5">Capability</th>
                      <th className="px-5 py-3.5">Basic Shorteners</th>
                      <th className="px-5 py-3.5">Heavy Analytics</th>
                      <th className="px-5 py-3.5 text-teal-700 dark:text-teal-400">
                        LinkTrail
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/8 dark:divide-slate-800">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature} className="align-top">
                        <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                          {row.feature}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                          {row.shorteners}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                          {row.heavy}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-teal-800 dark:text-teal-300">
                          {row.linktrail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ (AEO / SXO) */}
        <section
          id="faq"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                FAQ
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Common questions
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl border border-slate-900/10 bg-white px-5 py-4 transition-colors dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span>{item.q}</span>
                    <span className="font-mono text-xs text-slate-400 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900/8 bg-white transition-colors dark:border-slate-800/80 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LinkTrailLogo size={24} />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {APP_DOMAIN} · Unified link routing &amp; behavioral analytics.
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <a
              href="#how-it-works"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Architecture
            </a>
            <a
              href="#quickstart"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Quickstart
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
