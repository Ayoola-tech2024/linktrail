import type { Metadata } from "next";
import Link from "next/link";
import { CodeTabs } from "@/components/CodeTabs";
import { AnimatedCounter, Reveal } from "@/components/LandingMotion";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { PricingSection, type MarketingPlan } from "@/components/PricingSection";
import { SessionPreview } from "@/components/SessionPreview";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/trueTraffic";
const APP_DOMAIN = "truetraffic.damisile.name.ng";
const APP_URL = `https://${APP_DOMAIN}`;

export const metadata: Metadata = {
  alternates: {
    canonical: APP_URL,
  },
};

const STEPS = [
  {
    number: "01",
    title: "Share a trackable link",
    description:
      "Create a clean short link or QR code for Instagram, WhatsApp, email, ads, or your CV. Add an expiry date or click limit anytime.",
  },
  {
    number: "02",
    title: "Follow what happens next",
    description:
      "Paste one line on Shopify, WordPress, Webflow, Carrd, or Next.js. See how far visitors scroll, how long they stay, and what they tap.",
  },
  {
    number: "03",
    title: "Get pinged only when it counts",
    description:
      "Telegram and Discord alerts fire for real human visits and key actions, while scrapers and AI crawlers stay muted.",
  },
];

const AUDIENCES = [
  {
    title: "Online stores",
    description:
      "Know whether that Instagram post, WhatsApp drop, or influencer shoutout sent real buyers who scrolled and hit Checkout.",
  },
  {
    title: "Affiliates and creators",
    description:
      "Prove which link actually keeps people reading instead of trusting click counts inflated by preview bots.",
  },
  {
    title: "Founders and job seekers",
    description:
      "Know when a real recruiter, client, or founder opens your portfolio, reads your case studies, and downloads your CV.",
  },
  {
    title: "Marketers and builders",
    description:
      "See which AI engines crawl your pages for search, or pull live visitor timelines straight into Cursor and Claude.",
  },
];

const PRICING_TIERS: MarketingPlan[] = [
  {
    id: "free",
    name: "Starter",
    tagline: "Try it free and quiet the bot noise.",
    priceUsd: "$0",
    priceNgn: "₦0",
    cadence: "forever",
    ctaLabel: "Start free",
    ctaHref: "/signup",
    highlighted: false,
    features: [
      "10 Smart Links + QR codes",
      "5,000 human events / month",
      "Bot filtering & quiet AI log",
      "7-day timelines & alerts",
    ],
  },
  {
    id: "creator",
    name: "Creator",
    tagline: "For stores, affiliates, and solo builders.",
    priceUsd: "$5",
    priceNgn: "₦5,000",
    cadence: "/ month",
    ctaLabel: "Choose Creator",
    ctaHref: "/signup?plan=creator",
    highlighted: false,
    features: [
      "Unlimited Smart Links",
      "50,000 human events / month",
      "90-day history & CSV export",
      "5 uptime checks & API keys",
    ],
  },
  {
    id: "pro",
    name: "Growth Pro",
    tagline: "For growing brands and SEO/AEO teams.",
    priceUsd: "$12",
    priceNgn: "₦12,000",
    cadence: "/ month",
    ctaLabel: "Choose Growth Pro",
    ctaHref: "/signup?plan=pro",
    highlighted: true,
    features: [
      "Everything in Creator",
      "250,000 human events / month",
      "1-year history & AI referrals",
      "15 uptime checks & priority help",
    ],
  },
  {
    id: "agency",
    name: "Scale",
    tagline: "For teams managing multiple sites.",
    priceUsd: "$29",
    priceNgn: "₦29,000",
    cadence: "/ month",
    ctaLabel: "Choose Scale",
    ctaHref: "/signup?plan=agency",
    highlighted: false,
    features: [
      "Unlimited links across sites",
      "1,000,000 human events / month",
      "50 uptime monitors",
      "Bulk exports & onboarding",
    ],
  },
];

const FAQS = [
  {
    q: "How does it tell humans apart from bots?",
    a: "It checks known bot signatures and waits for real behavior like scrolling, tapping, moving a mouse, or keeping the page open before sending an alert.",
  },
  {
    q: "What happens to AI crawlers instead?",
    a: "They are saved quietly in their own tab so you can see whether Meta, OpenAI, Claude, or Perplexity are reading your pages without buzzing your phone.",
  },
  {
    q: "Do I need to be a developer to use it?",
    a: "No. Create short links and download QR codes right from the dashboard. If you have a website, paste one single line into Shopify, WordPress, Carrd, or Webflow.",
  },
  {
    q: "Does it track passwords, messages, or cookies?",
    a: "No. There are no tracking cookies, no session recordings, and no form capture. It only tracks basic page reads, scroll depth, and links you choose to tag.",
  },
  {
    q: "Can I pay in Naira or USD?",
    a: "Yes. Start free with no card required. Whenever you upgrade, Paystack supports both Naira and USD.",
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
        "Link shorteners stop at the click and bots pad your numbers. TrueTraffic filters out fake traffic, shows what real visitors read and click, and pings your phone only when it matters.",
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
        "Smart links, privacy-safe visitor timelines, real human Telegram and Discord alerts, uptime checks, and silent AI crawler tracking.",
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
          name: "Scale (USD)",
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
        "Branded Smart Links with QR codes, expiry dates, and click caps",
        "Privacy-safe embed script (~3.4 KB gzipped) with no cookies",
        "Real human verification and plain-English visitor timelines",
        "Silent AI crawler logging for AEO and GEO visibility",
        "Telegram and Discord alerts with quiet hours",
        "Uptime checks and latency monitoring",
        "Remote MCP server with 8 live tools for AI agents",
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
        <section className="px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="animate-fade-up text-balance text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.035em] text-[#111827] sm:text-6xl lg:text-[4.25rem] dark:text-white">
              See who clicked, and what they did next.
            </h1>
            <p className="animate-fade-up-delay-1 mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-[#4B5563] sm:text-xl dark:text-[#9CA3AF]">
              Link shorteners stop at the click and bots pad your numbers.
              TrueTraffic filters out fake traffic, shows how far real people
              read and what they clicked, and pings your phone only when it
              matters.
            </p>
            <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/signup"
                id="hero-quickstart-cta"
                data-pl-event="cta_quickstart"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#111827] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                Start free
              </Link>
              <a
                href="#timeline"
                id="hero-demo-cta"
                className="inline-flex h-12 items-center justify-center rounded-full border border-black/12 bg-white px-7 text-[15px] font-medium text-[#111827] transition-colors hover:bg-[#F2F0EC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/8"
              >
                See a real visit
              </a>
            </div>
            <p className="animate-fade-up-delay-3 mt-5 text-sm text-[#6B7280] dark:text-[#6B7280]">
              Free forever on Starter. No card required.
            </p>
          </div>

          <div className="animate-fade-up-delay-3 mx-auto mt-14 max-w-5xl rounded-[2rem] bg-[#F2F0EC] px-4 py-9 sm:mt-16 sm:px-10 sm:py-12 dark:bg-[#111419]">
            <SessionPreview />
          </div>
        </section>

        {/* Quiet Proof Numbers */}
        <section className="border-y border-black/[0.06] px-5 py-16 sm:px-8 sm:py-20 dark:border-white/[0.07]">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="grid grid-cols-2 gap-y-10 sm:grid-cols-4 sm:gap-8">
                <div>
                  <p className="font-display text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl dark:text-white">
                    <AnimatedCounter target={52} />
                  </p>
                  <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                    Real visitors in 7 days
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl dark:text-white">
                    <AnimatedCounter target={275} />
                  </p>
                  <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                    Verified reads &amp; scrolls
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl dark:text-white">
                    <AnimatedCounter target={132} />
                  </p>
                  <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                    AI bots logged quietly
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl font-semibold tracking-tight text-[#0F766E] sm:text-5xl dark:text-teal-400">
                    <AnimatedCounter target={0} />
                  </p>
                  <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                    False phone alerts
                  </p>
                </div>
              </div>
              <p className="mt-10 text-sm text-[#9CA3AF] dark:text-[#6B7280]">
                Measured during a real 7-day run on damisile.name.ng. Every bot
                hit stayed silent.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Signal vs Noise */}
        <section id="alert-proof" className="px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-5xl sm:leading-[1.1] dark:text-white">
                  Real interest vs. wasted clicks.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg dark:text-[#9CA3AF]">
                  Normal trackers mix bots and buyers together. TrueTraffic
                  separates them automatically so you know what is actually
                  working.
                </p>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-8 md:grid-cols-2">
              <Reveal delay={60}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-black/8 bg-white p-8 sm:p-10 dark:border-white/10 dark:bg-[#13161B]">
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E] dark:bg-teal-500/12 dark:text-teal-300">
                      Real human · Alert sent
                    </span>
                    <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                      Someone from London read your page for 1m 42s.
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                      Came from X, scrolled 75% of the way down, and clicked
                      your pricing link.
                    </p>
                  </div>
                  <p className="mt-8 border-t border-black/6 pt-5 text-sm text-[#6B7280] dark:border-white/8 dark:text-[#9CA3AF]">
                    Desktop · Verified human scroll
                  </p>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <div className="flex h-full flex-col justify-between rounded-3xl bg-[#F2F0EC] p-8 sm:p-10 dark:bg-[#111419]">
                  <div>
                    <span className="inline-block rounded-full bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                      Bot · Silenced
                    </span>
                    <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                      Meta AI crawled 9 blog posts in five minutes.
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                      Saved quietly in your AI Crawler log so you still see AI
                      search indexing, without waking your phone.
                    </p>
                  </div>
                  <p className="mt-8 border-t border-black/8 pt-5 text-sm text-[#6B7280] dark:border-white/8 dark:text-[#9CA3AF]">
                    Datacenter · Zero alerts sent
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <div id="features" className="scroll-mt-20" />
        <section
          id="how-it-works"
          className="border-t border-black/[0.06] px-5 py-24 sm:px-8 sm:py-32 dark:border-white/[0.07]"
        >
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-5xl sm:leading-[1.1] dark:text-white">
                From click to action in three steps.
              </h2>
            </Reveal>

            <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, idx) => (
                <Reveal key={step.number} delay={idx * 80}>
                  <div className="border-t border-black/10 pt-6 dark:border-white/12">
                    <span className="font-display text-sm font-semibold text-[#0F766E] dark:text-teal-400">
                      {step.number}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-[#111827] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Who It Is For */}
        <section
          id="use-cases"
          className="border-t border-black/[0.06] px-5 py-24 sm:px-8 sm:py-32 dark:border-white/[0.07]"
        >
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-5xl sm:leading-[1.1] dark:text-white">
                  Built for people who care if a click is real.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#4B5563] sm:text-lg dark:text-[#9CA3AF]">
                  Stop paying for fake reach or digging through heavy dashboards
                  nobody wants to open.
                </p>
              </div>
            </Reveal>

            <div className="mt-16 grid gap-x-12 gap-y-12 sm:grid-cols-2">
              {AUDIENCES.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="border-t border-black/8 pt-6 dark:border-white/10">
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-md text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* One-line Setup */}
        <section
          id="quickstart"
          className="border-t border-black/[0.06] px-5 py-24 sm:px-8 sm:py-32 dark:border-white/[0.07]"
        >
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-4xl dark:text-white">
                  One line to add. Works anywhere.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4B5563] sm:text-lg dark:text-[#9CA3AF]">
                  Copy a single tag into your site, or connect Cursor and Claude
                  using the built-in MCP server.
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-10">
                <CodeTabs appDomain={APP_DOMAIN} />
              </div>
            </Reveal>

            <div className="mt-6 flex flex-wrap gap-6 text-sm font-medium text-[#4B5563] dark:text-[#9CA3AF]">
              <Link
                href="/ai-visibility"
                className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                Free AI visibility check
              </Link>
              <Link
                href="/mcp"
                className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                Read MCP docs
              </Link>
              <Link
                href="/vs/posthog"
                className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                Compare with PostHog &amp; Bitly
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="border-t border-black/[0.06] px-5 py-24 sm:px-8 sm:py-32 dark:border-white/[0.07]"
        >
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <PricingSection tiers={PRICING_TIERS} />
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-black/[0.06] px-5 py-24 sm:px-8 sm:py-32 dark:border-white/[0.07]"
        >
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-4xl dark:text-white">
                Questions
              </h2>
            </Reveal>

            <div className="mt-10 divide-y divide-black/8 border-y border-black/8 dark:divide-white/10 dark:border-white/10">
              {FAQS.map((item) => (
                <details key={item.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-base font-semibold text-[#111827] sm:text-lg dark:text-white">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl font-normal text-[#9CA3AF] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="px-5 pb-28 pt-10 sm:px-8 sm:pb-36">
          <Reveal>
            <div className="mx-auto max-w-4xl rounded-[2rem] bg-[#111827] px-6 py-16 text-center text-white sm:px-14 sm:py-20 dark:bg-[#13161B] dark:ring-1 dark:ring-white/10">
              <h2 className="text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                Stop guessing what happens after a click.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-balance text-base leading-relaxed text-neutral-300 sm:text-lg">
                Start free, share one link or paste one line, and see real human
                visits in minutes.
              </p>
              <div className="mt-9">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-[15px] font-semibold text-[#111827] transition-colors hover:bg-neutral-100"
                >
                  Start free
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
