import type { Metadata } from "next";
import Link from "next/link";
import { CopyAgentPromptButton } from "@/components/CopyAgentPromptButton";
import {
  AnimatedCounter,
  LiveProofTicker,
  LiveSignalBadge,
  Reveal,
} from "@/components/LandingMotion";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { SessionPreview } from "@/components/SessionPreview";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/linktrail";
const APP_DOMAIN = "truetraffic.damisile.name.ng";
const APP_URL = `https://${APP_DOMAIN}`;

export const metadata: Metadata = {
  alternates: {
    canonical: APP_URL,
  },
};

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Smart Redirect & Attribution",
    endpoint: "GET /r/[slug]",
    description:
      "Share clean branded links across X, LinkedIn, GitHub, WhatsApp, and email. TrueTraffic captures referrer, UTM params, city/country, and separates preview bots & AI crawlers before returning an instant HTTP 307 redirect.",
  },
  {
    step: "02",
    title: "Human-Signal Verification",
    endpoint: "public/t.js (~3.4 KB gzipped)",
    description:
      "Drop one dependency-free script (~3.4 KB gzipped / 12.2 KB raw) onto your site. It keeps a single sessionStorage UUID, cleans the URL bar, and emits human_verified only on real scroll, pointer, touch, key, or 3+ seconds of visible tab dwell.",
  },
  {
    step: "03",
    title: "Clean Alerts & AEO Logs",
    endpoint: "POST /api/event",
    description:
      "Verified humans trigger rich Telegram or Discord alerts with referrer, UTM, and a 0-100 Human Score. AI crawlers like Meta-ExternalAgent and GPTBot are logged silently to AEO Intelligence with zero phone buzzes.",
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
      "Get pinged when a real human recruiter or investor reads your case studies or downloads your CV, while Meta, OpenAI, and Claude crawlers log quietly in the background.",
  },
  {
    badge: "Online Stores",
    title: "Track drops without heavy scripts",
    description:
      "Paste one ~3.4 KB gzipped tag into Shopify, WooCommerce, or Carrd. Tag Add to Cart or Checkout buttons with data-pl-event, with no cookies, no slowdown, and no complex dashboards.",
  },
  {
    badge: "Developers & AI Builders",
    title: "Manage analytics from Cursor & Claude",
    description:
      "Use the built-in Remote MCP Server (/api/mcp) with 8 live tools and personal API keys to create smart links, pull referrer stats, and inspect AI crawler sweeps right inside your IDE.",
  },
];

const PRICING_TIERS = [
  {
    id: "free",
    name: "Starter",
    tagline: "Everything you need to kill bot noise on day one.",
    priceUsd: "$0",
    priceNgn: "₦0",
    cadence: "forever",
    ctaLabel: "Start Free",
    ctaHref: "/signup",
    highlighted: false,
    features: [
      "10 Smart Links (/r/slug) + QR codes",
      "5,000 human events / month",
      "0-100 Human Score + bot filtering",
      "Silent AI crawler (AEO/GEO) log",
      "7-day visitor timelines",
      "1 uptime monitor + Telegram/Discord alerts",
    ],
  },
  {
    id: "creator",
    name: "Creator",
    tagline: "For solo builders, online stores, and affiliates.",
    priceUsd: "$5",
    priceNgn: "₦5,000",
    cadence: "/ month",
    ctaLabel: "Start Creator",
    ctaHref: "/signup?plan=creator",
    highlighted: false,
    features: [
      "Unlimited Smart Links + source tags",
      "50,000 human events / month",
      "90-day history + CSV/JSON export",
      "Quiet hours & custom alert rules",
      "5 uptime & latency monitors",
      "Personal MCP API keys (/api/mcp)",
    ],
  },
  {
    id: "pro",
    name: "Growth Pro",
    tagline: "For growing SaaS products, stores, and SEO/AEO teams.",
    priceUsd: "$12",
    priceNgn: "₦12,000",
    cadence: "/ month",
    ctaLabel: "Upgrade to Growth Pro",
    ctaHref: "/signup?plan=pro",
    highlighted: true,
    features: [
      "Everything in Creator, plus:",
      "250,000 human events / month",
      "1-year event & AI crawler retention",
      "15 uptime & SSL monitors",
      "AI referral attribution (ChatGPT, Claude, Perplexity)",
      "Priority support",
    ],
  },
  {
    id: "agency",
    name: "Scale / Agency",
    tagline: "For agencies and teams managing multiple client sites.",
    priceUsd: "$29",
    priceNgn: "₦29,000",
    cadence: "/ month",
    ctaLabel: "Choose Agency",
    ctaHref: "/signup?plan=agency",
    highlighted: false,
    features: [
      "Unlimited Smart Links across client sites",
      "1,000,000 human events / month",
      "50 uptime monitors + instant down alerts",
      "Multi-client AEO & funnel reporting",
      "365-day full retention & bulk exports",
      "Dedicated onboarding",
    ],
  },
];

const CHANNELS = [
  {
    surface: "Websites & Stores",
    constraint: "Full JavaScript execution allowed",
    strategy:
      "~3.4 KB gzipped (12.2 KB raw) /s.js captures referrer, UTMs, scroll milestones, dwell time, human_verified signals, and silent AI crawlers.",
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
      "Share Smart Links in READMEs, bios, Featured cards, and posts, then stitch the visitor's session the moment they land.",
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
    q: "What is TrueTraffic?",
    a: "TrueTraffic is a smart link router, privacy-safe behavioral tracker, and AI crawler (AEO/GEO) intelligence platform. It shows you real human visitors with referrer/UTM attribution and plain-English timelines, while silently logging AI crawlers without buzzing your phone.",
  },
  {
    q: "Why don't AI crawlers like Meta-ExternalAgent or GPTBot trigger my alerts?",
    a: "TrueTraffic combines multi-layer User-Agent matching (Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, Bytespider, generic bots/headless tools), datacenter ASN checks, and human-signal verification. Alerts only fire when a real visitor scrolls, moves their pointer, taps, presses a key, or dwells visibly for 3+ seconds.",
  },
  {
    q: "What happens to AI crawler visits instead of getting deleted?",
    a: "They are logged silently into a dedicated crawler_events table and surfaced in the AI Crawlers / AEO tab. You can track which blog posts, docs, or product pages are being swept for AI search and training indexes without polluting your human visitor feed.",
  },
  {
    q: "Does TrueTraffic capture referrer and UTM parameters?",
    a: "Yes. Every session captures document.referrer, referrer hostname, utm_source, utm_medium, utm_campaign, utm_term, utm_content, ?ref=, and AI referral sources. First-touch attribution is persisted across page transitions and displayed directly inside your Telegram/Discord alerts and dashboard.",
  },
  {
    q: "Can I use TrueTraffic on Shopify, WordPress, or Carrd without coding?",
    a: "Yes. Create smart links in the dashboard using one-click presets, then paste one <script> tag into your site header. No npm, build step, or developer setup required.",
  },
  {
    q: "Can I pay in NGN (₦) or USD ($)?",
    a: "Yes. Start on Starter ($0 / ₦0 forever). Upgrade anytime via Paystack in NGN or USD: Creator is $5 / ₦5,000 mo, Growth Pro is $12 / ₦12,000 mo, and Scale / Agency is $29 / ₦29,000 mo.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: "TrueTraffic",
      url: APP_URL,
      logo: `${APP_URL}/logo.png`,
      sameAs: [GITHUB_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      url: APP_URL,
      name: "TrueTraffic",
      publisher: { "@id": `${APP_URL}/#organization` },
      description:
        "Real human visitors. Zero bot noise. Full AI crawler visibility. Smart link routing, referrer/UTM attribution, and silent AEO intelligence.",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${APP_URL}/#software`,
      name: "TrueTraffic",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: APP_URL,
      image: `${APP_URL}/og-image.png`,
      screenshot: `${APP_URL}/og-image.png`,
      publisher: { "@id": `${APP_URL}/#organization` },
      author: { "@id": `${APP_URL}/#organization` },
      description:
        "A smart link router and ~3.4 KB gzipped (12.2 KB raw) website tracker that verifies real human visitors with a 0-100 Human Score, captures referrer/UTM attribution, sends clean Telegram/Discord alerts, monitors uptime, and silently logs AI crawlers for AEO/GEO visibility.",
      offers: [
        {
          "@type": "Offer",
          name: "Starter (Free)",
          price: "0",
          priceCurrency: "USD",
          url: `${APP_URL}/signup`,
          availability: "https://schema.org/InStock",
          priceValidUntil: "2027-12-31",
        },
        {
          "@type": "Offer",
          name: "Creator (USD)",
          price: "5",
          priceCurrency: "USD",
          url: `${APP_URL}/signup?plan=creator`,
          availability: "https://schema.org/InStock",
          priceValidUntil: "2027-12-31",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "5",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
        {
          "@type": "Offer",
          name: "Growth Pro (USD)",
          price: "12",
          priceCurrency: "USD",
          url: `${APP_URL}/signup?plan=pro`,
          availability: "https://schema.org/InStock",
          priceValidUntil: "2027-12-31",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "12",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
        {
          "@type": "Offer",
          name: "Scale / Agency (USD)",
          price: "29",
          priceCurrency: "USD",
          url: `${APP_URL}/signup?plan=agency`,
          availability: "https://schema.org/InStock",
          priceValidUntil: "2027-12-31",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "29",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
      ],
      featureList: [
        "Branded HTTP 307 Smart Links",
        "~3.4 KB gzipped (12.2 KB raw) zero-dependency embed script (/s.js)",
        "0-100 Human Score & human-signal verification (human_verified)",
        "Referrer, UTM & AI referral attribution",
        "Silent AI crawler logging & AEO/GEO intelligence",
        "Per-workspace Telegram and Discord alerts",
        "Plain-English visitor session timelines",
        "Remote MCP Server (/api/mcp) with 8 live tools for AI agents",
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
      <MarketingHeader activePath="/" />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-900/5">
          <div
            aria-hidden="true"
            className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            className="animate-glow-drift pointer-events-none absolute -top-24 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full bg-teal-500/20 blur-3xl dark:bg-teal-400/15"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6 min-w-0">
                <LiveSignalBadge />
                <p className="animate-fade-up mt-4 font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Smart links · Human attribution · AEO intelligence
                </p>
                <h1 className="animate-fade-up-delay-1 mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08] dark:text-slate-50">
                  Real human visitors. Zero bot noise. Full AI crawler visibility.
                </h1>
                <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
                  Bitly stops at the click. PostHog takes an hour to configure.
                  Better Stack only checks uptime. TrueTraffic combines smart
                  links, verified human visitor timelines, silent AI crawler
                  tracking, and live uptime alerts in one lightweight script.
                </p>

                <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/signup"
                    id="hero-quickstart-cta"
                    data-pl-event="cta_quickstart"
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  >
                    Start Free, No Card Required
                  </Link>
                  <a
                    href="#pricing"
                    id="hero-pricing-cta"
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-all hover:-translate-y-0.5 hover:border-teal-600/30 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
                      ~3.4 KB gzipped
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

              <div className="animate-fade-up-delay-2 lg:col-span-6 min-w-0">
                <div className="animate-float-slow">
                  <SessionPreview />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Scrolling Proof Ticker */}
        <LiveProofTicker />

        {/* Animated Live Proof Counters */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Reveal delay={0}>
              <div className="rounded-2xl border border-slate-900/10 bg-white p-5 transition-all hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                  <AnimatedCounter target={52} />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Real human visitors (7d)
                </p>
              </div>
            </Reveal>
            <Reveal delay={70}>
              <div className="rounded-2xl border border-slate-900/10 bg-white p-5 transition-all hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-3xl font-bold tracking-tight text-teal-700 sm:text-4xl dark:text-teal-400">
                  <AnimatedCounter target={275} />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Verified scrolls &amp; reads
                </p>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <div className="rounded-2xl border border-slate-900/10 bg-white p-5 transition-all hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-3xl font-bold tracking-tight text-amber-600 sm:text-4xl dark:text-amber-400">
                  <AnimatedCounter target={132} />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  AI crawlers logged silently
                </p>
              </div>
            </Reveal>
            <Reveal delay={210}>
              <div className="rounded-2xl border border-slate-900/10 bg-white p-5 transition-all hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
                <p className="font-mono text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                  <AnimatedCounter target={0} />
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Fake bot alerts sent
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Live Telegram Alert Proof Card */}
        <section
          id="alert-proof"
          className="border-t border-slate-900/8 bg-white py-16 transition-colors sm:py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Live Alert Proof
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Your phone only buzzes when it&apos;s a real person.
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  Stop waking up to datacenter crawler floods masquerading as
                  buyers. TrueTraffic verifies human engagement first and routes AI
                  indexers quietly to your AEO log.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {/* Real Human Alert */}
              <Reveal delay={60}>
                <div className="min-w-0 rounded-2xl border border-teal-600/30 bg-[#FAFAF9] p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-teal-500/30 dark:bg-slate-900/90">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-3 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="animate-live-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
                      </span>
                      @linkTrail_bot · Telegram
                    </span>
                    <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/30">
                      Real Human Alert (Sent)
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
              </Reveal>

              {/* AI Crawler Sweep */}
              <Reveal delay={140}>
                <div className="min-w-0 rounded-2xl border border-amber-500/30 bg-[#FAFAF9] p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-amber-500/30 dark:bg-slate-900/90">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-3 dark:border-slate-800">
                    <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                      crawler_events · AEO Intelligence
                    </span>
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/20 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-500/30">
                      AI Crawler Sweep (Muted)
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    <p className="font-mono text-xs font-semibold text-slate-900 sm:text-[13px] dark:text-slate-50">
                      Meta-ExternalAgent · 9 blog pages swept from DeKalb, US
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-100 dark:bg-amber-950/60">
                      <div className="animate-sweep-bar h-full w-1/3 rounded-full bg-amber-500/70" />
                    </div>
                    <p className="text-xs leading-6 text-slate-600 sm:text-[13px] dark:text-slate-400">
                      Logged silently to AEO Intelligence with zero phone buzzes.
                      Review sweeps from Meta, OpenAI, Anthropic, and Perplexity
                      anytime inside your dashboard.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <div id="features" className="scroll-mt-16" />
        <section
          id="how-it-works"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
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
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 90}>
                  <div className="flex h-full flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-teal-500/40">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 font-mono text-xs font-bold text-teal-700 dark:bg-teal-950/70 dark:text-teal-400">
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
                </Reveal>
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
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Use Cases
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Simple enough for non-developers. Powerful for builders.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {USE_CASES.map((item, idx) => (
                <Reveal key={item.badge} delay={idx * 80}>
                  <div className="h-full rounded-xl border border-slate-900/10 bg-[#FAFAF9] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-teal-500/40">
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
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Pricing (USD / NGN)
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                  One price instead of Bitly + PostHog + Better Stack.
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  Start free with zero credit card required. Upgrade anytime in
                  USD or NGN via Paystack.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PRICING_TIERS.map((tier, idx) => (
                <Reveal key={tier.id} delay={idx * 75} className="flex">
                  <div
                    className={`flex w-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
                      tier.highlighted
                        ? "border-teal-600/60 bg-white shadow-lg ring-2 ring-teal-500/20 hover:shadow-xl dark:border-teal-400/60 dark:bg-slate-900"
                        : "border-slate-900/10 bg-white/80 hover:border-teal-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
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
                </Reveal>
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
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Where it works
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Made for the places you actually share links.
                </h2>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="mt-10 overflow-hidden rounded-xl border border-slate-900/10 bg-[#FAFAF9] dark:border-slate-800 dark:bg-slate-900/70">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-900/8 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        <th className="px-5 py-3.5">Surface / Channel</th>
                        <th className="px-5 py-3.5">Platform Constraint</th>
                        <th className="px-5 py-3.5">TrueTraffic Strategy</th>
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
            </Reveal>
          </div>
        </section>

        {/* Quickstart / Drop-in Integration */}
        <section
          id="quickstart"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <Reveal className="lg:col-span-5 min-w-0">
                <div>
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
              </Reveal>

              <div className="space-y-4 lg:col-span-7 min-w-0">
                <Reveal delay={60}>
                  <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 transition-all duration-300 hover:border-teal-500/40 dark:border-slate-800">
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
                </Reveal>

                <Reveal delay={130}>
                  <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 transition-all duration-300 hover:border-teal-500/40 dark:border-slate-800">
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
                </Reveal>

                <Reveal delay={200}>
                  <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100 transition-all duration-300 hover:border-teal-500/40 dark:border-slate-800">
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
    "truetraffic": {
      "url": "https://${APP_DOMAIN}/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}`}</code>
                    </pre>
                  </div>
                </Reveal>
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
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  Comparison
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Why people switch to TrueTraffic.
                </h2>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="mt-8 overflow-hidden rounded-xl border border-slate-900/10 bg-[#FAFAF9] dark:border-slate-800 dark:bg-slate-900/70">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-900/8 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        <th className="px-5 py-3.5">Capability</th>
                        <th className="px-5 py-3.5">Basic Shorteners</th>
                        <th className="px-5 py-3.5">Heavy Analytics</th>
                        <th className="px-5 py-3.5 text-teal-700 dark:text-teal-400">
                          TrueTraffic
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/8 dark:divide-slate-800">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.feature} className="align-top transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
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
            </Reveal>
          </div>
        </section>

        {/* FAQ (AEO / SXO) */}
        <section
          id="faq"
          className="border-t border-slate-900/8 py-16 sm:py-20 dark:border-slate-800/80"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
                  FAQ
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  Common questions
                </h2>
              </div>
            </Reveal>

            <div className="mt-8 space-y-3">
              {FAQS.map((item, idx) => (
                <Reveal key={item.q} delay={idx * 45}>
                  <details
                    className="group rounded-xl border border-slate-900/10 bg-white px-5 py-4 transition-all duration-200 hover:border-teal-500/35 dark:border-slate-800 dark:bg-slate-900/70"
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
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
