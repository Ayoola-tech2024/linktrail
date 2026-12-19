import Link from "next/link";
import { CopyAgentPromptButton } from "@/components/CopyAgentPromptButton";
import { LinkTrailLogo } from "@/components/Logo";
import { SessionPreview } from "@/components/SessionPreview";
import { ThemeToggle } from "@/components/ThemeToggle";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/linktrail";
const APP_DOMAIN = "linktrail.damisile.name.ng";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Smart Redirect & Attribution",
    endpoint: "GET /r/[slug]",
    description:
      "Share clean branded links across X, LinkedIn, GitHub, WhatsApp, and email. LinkTrail captures referrer, UTM params, city/country, and separates preview bots & AI crawlers before returning an instant HTTP 307 redirect.",
  },
  {
    step: "02",
    title: "Human-Signal Verification",
    endpoint: "public/t.js (~2 KB)",
    description:
      "Drop one dependency-free script onto your site. It keeps a single sessionStorage UUID, cleans the URL bar, and emits human_verified only on real scroll, pointer, touch, key, or 3+ seconds of visible tab dwell.",
  },
  {
    step: "03",
    title: "Clean Alerts & AEO Logs",
    endpoint: "POST /api/event",
    description:
      "Verified humans trigger rich Telegram or Discord alerts with referrer, UTM, and Human Score. AI crawlers like Meta-ExternalAgent and GPTBot are logged silently to AEO Intelligence—zero phone buzzes.",
  },
];

const USE_CASES = [
  {
    badge: "Creators & Affiliates",
    title: "Know which bio link actually converts",
    description:
      "Stop trusting inflated bot click counters. See which Instagram, X, YouTube, or newsletter link sends real readers who scroll, stay, and click your offer.",
  },
  {
    badge: "Founders & Portfolios",
    title: "Spot real founders, mute AI sweeps",
    description:
      "Get pinged when a real human recruiter or investor reads your case studies or downloads your CV—while Meta, OpenAI, and Claude crawlers log quietly in the background.",
  },
  {
    badge: "Online Stores",
    title: "Track drops without heavy scripts",
    description:
      "Paste one <2 KB tag into Shopify, WooCommerce, or Carrd. Tag Add to Cart or Checkout buttons with data-pl-event—no cookies, no slowdown, no complex dashboards.",
  },
  {
    badge: "Developers & AI Builders",
    title: "Manage analytics from Cursor & Claude",
    description:
      "Use the built-in Remote MCP Server (/api/mcp) with personal API keys to create smart links, pull referrer stats, and inspect AI crawler sweeps right inside your IDE.",
  },
];

const PRICING_TIERS = [
  {
    id: "free",
    name: "Free",
    tagline: "Everything you need to kill bot noise on day one.",
    priceUsd: "$0",
    priceNgn: "₦0",
    cadence: "forever",
    ctaLabel: "Start Free",
    ctaHref: "/signup",
    highlighted: false,
    features: [
      "5 smart links",
      "1,000 human events / month",
      "AI crawler detection & silent AEO log",
      "7-day history & session timelines",
      "Telegram & Discord alerts",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For growing creators, stores, founders, and AI teams.",
    priceUsd: "$5",
    priceNgn: "₦5,000",
    cadence: "/ month",
    ctaLabel: "Upgrade to Pro",
    ctaHref: "/signup?plan=pro",
    highlighted: true,
    features: [
      "Unlimited smart links",
      "50,000 human events / month",
      "Full AEO / AI crawler analytics & sweep detection",
      "Quiet hours & custom alert rules",
      "CSV / JSON data export",
      "Personal MCP API keys (/api/mcp)",
      "1-year event retention",
      "Priority support",
    ],
  },
];

const CHANNELS = [
  {
    surface: "Websites & Stores",
    constraint: "Full JavaScript execution allowed",
    strategy:
      "Under-2 KB /s.js captures referrer, UTMs, scroll milestones, dwell time, human_verified signals, and silent AI crawlers.",
  },
  {
    surface: "Emails & Signatures",
    constraint: "Scripts blocked; 1×1 pixels cached by Apple MPP & Gmail",
    strategy:
      "Skip fragile open pixels and use deterministic Smart Links as your verified click-to-read signal.",
  },
  {
    surface: "GitHub & X / LinkedIn",
    constraint: "Closed sandboxes; zero third-party embeds",
    strategy:
      "Share Smart Links in READMEs, bios, Featured cards, and posts—then stitch the visitor's session the moment they land.",
  },
  {
    surface: "AI Search & Crawlers",
    constraint: "Stateless datacenter sweeps pollute normal analytics",
    strategy:
      "Detect Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot & Bytespider and route them quietly to crawler_events.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Setup time",
    shorteners: "1 min (link only)",
    heavy: "Hours (SDKs + config)",
    linktrail: "1 min (link + 1 script tag)",
  },
  {
    feature: "Referrer & UTM attribution",
    shorteners: "Basic or paid add-on",
    heavy: "Complex setup & reports",
    linktrail: "First-touch referrer, UTM & AI referrals",
  },
  {
    feature: "Bot & AI crawler noise",
    shorteners: "Inflates click counts",
    heavy: "Filters poorly or drops data",
    linktrail: "Mutes alerts + logs AEO crawler table",
  },
  {
    feature: "AI Crawler / AEO Intelligence",
    shorteners: "Not available",
    heavy: "Not available",
    linktrail: "Built-in (Meta, OpenAI, Claude, Perplexity)",
  },
  {
    feature: "Real-time human alerts",
    shorteners: "Rare / expensive tiers",
    heavy: "Complex webhook pipelines",
    linktrail: "Telegram & Discord (verified humans only)",
  },
  {
    feature: "Ad-blocker & privacy safety",
    shorteners: "Link redirect only",
    heavy: "Often blocked; cookie banners",
    linktrail: "Cookieless /s.js + zero keylogging",
  },
];

const FAQS = [
  {
    q: "What is LinkTrail?",
    a: "LinkTrail is a smart link router, privacy-safe behavioral tracker, and AI crawler (AEO/GEO) intelligence platform. It shows you real human visitors with referrer/UTM attribution and plain-English timelines—while silently logging AI crawlers without buzzing your phone.",
  },
  {
    q: "Why don't AI crawlers like Meta-ExternalAgent or GPTBot trigger my alerts?",
    a: "LinkTrail combines multi-layer User-Agent matching (Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, Bytespider, generic bots/headless tools), datacenter ASN checks, and human-signal verification. Alerts only fire when a real visitor scrolls, moves their pointer, taps, presses a key, or dwells visibly for 3+ seconds.",
  },
  {
    q: "What happens to AI crawler visits instead of getting deleted?",
    a: "They are logged silently into a dedicated crawler_events table and surfaced in the AI Crawlers / AEO tab. You can track which blog posts, docs, or product pages are being swept for AI search and training indexes—without polluting your human visitor feed.",
  },
  {
    q: "Does LinkTrail capture referrer and UTM parameters?",
    a: "Yes. Every session captures document.referrer, referrer hostname, utm_source, utm_medium, utm_campaign, utm_term, utm_content, ?ref=, and AI referral sources. First-touch attribution is persisted across page transitions and displayed directly inside your Telegram/Discord alerts and dashboard.",
  },
  {
    q: "Can I use LinkTrail on Shopify, WordPress, or Carrd without coding?",
    a: "Yes. Create smart links in the dashboard using one-click presets, then paste one <script> tag into your site header—no npm, build step, or developer setup required.",
  },
  {
    q: "Can I pay in NGN (₦) or USD ($)?",
    a: "Yes. Start on the Free plan ($0 / ₦0 forever). When you need unlimited links, 50,000 monthly human events, quiet hours, CSV/JSON export, MCP API keys, and 1-year retention, Pro is $5/month or ₦5,000/month.",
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
        "Real human visitors. Zero bot noise. Full AI crawler visibility. Smart link routing, referrer/UTM attribution, and silent AEO intelligence.",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://linktrail.damisile.name.ng/#software",
      name: "LinkTrail",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://linktrail.damisile.name.ng",
      description:
        "A smart link router and under-2 KB website tracker that verifies real human visitors, captures referrer/UTM attribution, sends clean Telegram/Discord alerts, and silently logs AI crawlers for AEO/GEO visibility.",
      offers: [
        {
          "@type": "Offer",
          name: "Free",
          price: "0",
          priceCurrency: "USD",
        },
        {
          "@type": "Offer",
          name: "Pro",
          price: "5",
          priceCurrency: "USD",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "5",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
      ],
      featureList: [
        "Branded HTTP 307 Smart Links",
        "Under 2 KB zero-dependency embed script (/s.js)",
        "Human-signal verification (human_verified)",
        "Referrer, UTM & AI referral attribution",
        "Multi-layer AI crawler detection & silent AEO log",
        "Per-workspace Telegram and Discord alerts",
        "Plain-English visitor session timelines",
        "Built-in Remote MCP Server (/api/mcp) for AI agents",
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
              href="#use-cases"
              id="nav-use-cases"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Use Cases
            </a>
            <a
              href="#pricing"
              id="nav-pricing"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Pricing
            </a>
            <a
              href="#quickstart"
              id="nav-quickstart"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              Quickstart
            </a>
            <a
              href="#faq"
              id="nav-faq"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-50"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              id="nav-login"
              className="hidden h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3.5 text-sm font-medium text-slate-800 transition-all hover:bg-slate-50 sm:inline-flex dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              id="nav-get-started"
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-sm font-medium text-white transition-all hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Get Started
            </Link>

            {/* Mobile dropdown menu (zero extra client JS) */}
            <details className="relative md:hidden">
              <summary
                aria-label="Toggle navigation menu"
                className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-slate-900/12 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              </summary>
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-900/10 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <a
                  href="#how-it-works"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  How it works
                </a>
                <a
                  href="#use-cases"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Use Cases
                </a>
                <a
                  href="#pricing"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Pricing
                </a>
                <a
                  href="#quickstart"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Quickstart
                </a>
                <a
                  href="#faq"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  FAQ
                </a>
                <div className="my-1 border-t border-slate-900/8 dark:border-slate-800" />
                <Link
                  href="/login"
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Sign In
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  GitHub ↗
                </a>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="animate-fade-up font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Smart links · Human attribution · AEO intelligence
              </p>
              <h1 className="animate-fade-up-delay-1 mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08] dark:text-slate-50">
                Real human visitors. Zero bot noise. Full AI crawler visibility.
              </h1>
              <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
                Built for creators, store owners, affiliates, founders, and
                developers. See exactly where real buyers and readers came from
                (referrer + UTM), get Telegram alerts only after human
                engagement, and silently track AI crawlers indexing your site.
              </p>

              <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/signup"
                  id="hero-quickstart-cta"
                  data-pl-event="cta_quickstart"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  Start Free — No Card Required
                </Link>
                <a
                  href="#pricing"
                  id="hero-pricing-cta"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-all hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View Pricing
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
                    Alert signal
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Humans only
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    AI crawlers
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Logged silently
                  </dd>
                </div>
              </dl>
            </div>

            <div className="animate-fade-up-delay-2 lg:col-span-6">
              <SessionPreview />
            </div>
          </div>
        </section>

        {/* Live Telegram Alert Proof Card */}
        <section
          id="alert-proof"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Live Alert Proof
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Your phone only buzzes when it&apos;s a real person.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Stop waking up to datacenter crawler floods masquerading as
                buyers. LinkTrail verifies human engagement first and routes AI
                indexers quietly to your AEO log.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {/* Real Human Alert */}
              <div className="rounded-2xl border border-teal-600/30 bg-[#FAFAF9] p-6 shadow-xs dark:border-teal-500/30 dark:bg-slate-900/90">
                <div className="flex items-center justify-between gap-2 border-b border-slate-900/8 pb-3 dark:border-slate-800">
                  <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                    @linkTrail_bot · Telegram
                  </span>
                  <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/30">
                    Real Human Alert (Sent ✅)
                  </span>
                </div>
                <div className="mt-4 space-y-2.5 font-mono text-xs leading-6 text-slate-800 sm:text-[13px] dark:text-slate-200">
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    Verified Human Visitor · Score 88/100
                  </p>
                  <p>
                    <span className="text-slate-500 dark:text-slate-400">
                      Source:{" "}
                    </span>
                    x.com (utm_source=launch)
                  </p>
                  <p>
                    <span className="text-slate-500 dark:text-slate-400">
                      Location:{" "}
                    </span>
                    London, UK · Desktop
                  </p>
                  <p>
                    <span className="text-slate-500 dark:text-slate-400">
                      Engagement:{" "}
                    </span>
                    1m 42s · 75% scroll
                  </p>
                </div>
              </div>

              {/* AI Crawler Sweep */}
              <div className="rounded-2xl border border-amber-500/30 bg-[#FAFAF9] p-6 shadow-xs dark:border-amber-500/30 dark:bg-slate-900/90">
                <div className="flex items-center justify-between gap-2 border-b border-slate-900/8 pb-3 dark:border-slate-800">
                  <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    crawler_events · AEO Intelligence
                  </span>
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/20 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-500/30">
                    AI Crawler Sweep (Muted 🔇)
                  </span>
                </div>
                <div className="mt-4 space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
                  <p className="font-mono text-xs font-semibold text-slate-900 sm:text-[13px] dark:text-slate-50">
                    Meta-ExternalAgent · 9 blog pages swept from DeKalb, US
                  </p>
                  <p className="text-xs leading-6 text-slate-600 sm:text-[13px] dark:text-slate-400">
                    Logged silently to AEO Intelligence — zero phone buzzes.
                    Review sweeps from Meta, OpenAI, Anthropic, and Perplexity
                    anytime inside your dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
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
                  className="flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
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

        {/* Use Cases */}
        <section
          id="use-cases"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Use Cases
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Simple enough for non-developers. Powerful for builders.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {USE_CASES.map((item) => (
                <div
                  key={item.badge}
                  className="rounded-xl border border-slate-900/10 bg-[#FAFAF9] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
                >
                  <span className="inline-block rounded-md bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-medium text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                    {item.badge}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Pricing (USD / NGN)
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                Honest pricing built to scale with you.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Start free with zero credit card required. Upgrade anytime in
                USD or NGN.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {PRICING_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 transition-all ${
                    tier.highlighted
                      ? "border-teal-600/50 bg-white shadow-lg ring-1 ring-teal-500/20 dark:border-teal-500/50 dark:bg-slate-900"
                      : "border-slate-900/10 bg-white/80 dark:border-slate-800 dark:bg-slate-900/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                        {tier.name}
                      </h3>
                      {tier.highlighted && (
                        <span className="rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-teal-500 dark:text-slate-950">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      {tier.tagline}
                    </p>

                    <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                        {tier.priceUsd}
                      </span>
                      <span className="text-lg font-medium text-slate-400">
                        /
                      </span>
                      <span className="text-2xl font-semibold tracking-tight text-teal-700 dark:text-teal-400">
                        {tier.priceNgn}
                      </span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {tier.cadence}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-3 border-t border-slate-900/8 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 text-teal-600 dark:text-teal-400"
                          >
                            ✓
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={tier.ctaHref}
                    className={`mt-8 inline-flex h-11 w-full items-center justify-center rounded-lg px-4 text-sm font-semibold transition-all ${
                      tier.highlighted
                        ? "bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                        : "border border-slate-900/12 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {tier.ctaLabel}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Where It Works */}
        <section
          id="channels"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                Where it works
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Made for the places you actually share links.
              </h2>
            </div>

            <div className="mt-10 overflow-hidden rounded-xl border border-slate-900/10 bg-[#FAFAF9] dark:border-slate-800 dark:bg-slate-900/70">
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
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <LinkTrailLogo size={24} />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {APP_DOMAIN} · Human visitor attribution &amp; AI crawler
              intelligence.
            </span>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link
              href="/#pricing"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Pricing
            </Link>
            <Link
              href="/login"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Sign Up
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Terms
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
