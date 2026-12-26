import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/vs/better-stack`;

export const metadata: Metadata = {
  title: "TrueTraffic vs Better Stack",
  description:
    "Compare TrueTraffic and Better Stack for uptime checks, real human visitor alerts, smart links, and silent AI crawler tracking.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "TrueTraffic vs Better Stack",
    description:
      "Compare TrueTraffic and Better Stack for uptime checks, real human visitor alerts, smart links, and silent AI crawler tracking.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic vs Better Stack comparison",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic vs Better Stack",
    description:
      "Uptime checks combined with real human visitor timelines and quiet bot filtering.",
    images: ["/og-image.png?v=2"],
  },
};

const ROWS = [
  {
    feature: "Best for",
    truetraffic: "Solo founders, stores, and creators who want uptime checks plus real visitor alerts in one place",
    other: "Engineering teams running on-call rotations, incident management, and large log pipelines",
  },
  {
    feature: "Uptime & latency checks",
    truetraffic: "Built in (on-demand checks today; 1 to 50 monitors by plan)",
    other: "Full scheduled monitoring, multi-region checks, and public status pages",
  },
  {
    feature: "Who clicked & what they did",
    truetraffic: "Built in (scroll depth, dwell time, key actions, 0-100 Human Score)",
    other: "Not built in",
  },
  {
    feature: "Smart links & QR codes",
    truetraffic: "Built in (PNG/SVG QR codes, expiry dates, click limits)",
    other: "Not built in",
  },
  {
    feature: "AI crawler (AEO) tracking",
    truetraffic: "Built in (logs Meta, OpenAI, Claude, and Perplexity silently)",
    other: "Not built in",
  },
  {
    feature: "Starting price",
    truetraffic: "Free Starter ($0 / ₦0), Creator $5 / ₦5,000 mo, Growth Pro $12 / ₦12,000 mo",
    other: "Free basic tier; paid team plans typically start higher",
  },
];

const FAQS = [
  {
    q: "Should I pick TrueTraffic or Better Stack?",
    a: "Pick Better Stack if you run a larger engineering team that needs on-call schedules, incident escalation, and centralized logs. Pick TrueTraffic if you want lightweight uptime checks alongside smart links, verified human visitor timelines, and quiet AI crawler logs in one affordable tool.",
  },
  {
    q: "Can TrueTraffic replace my incident response stack?",
    a: "No. TrueTraffic focuses on telling you whether your site is reachable, who clicked your links, what real people did next, and which AI crawlers read your pages. For enterprise SRE workflows, Better Stack is purpose-built.",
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
          name: "TrueTraffic vs Better Stack",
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

export default function VsBetterStackPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <MarketingHeader activePath="/vs/better-stack" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-5xl">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Link href="/" className="hover:text-[#111827] dark:hover:text-white">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="text-[#111827] dark:text-white">TrueTraffic vs Better Stack</span>
            </nav>

            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              TrueTraffic vs Better Stack
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Better Stack is built for engineering teams managing on-call
              rotations and log pipelines. TrueTraffic combines simple uptime
              checks with smart links, real human visitor timelines, and silent
              AI crawler tracking so solo operators only need one tool.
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
                Free AI visibility check
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Side-by-side comparison
            </h2>

            <div className="mt-8 overflow-x-auto rounded-3xl border border-black/8 bg-white dark:border-white/10 dark:bg-[#13161B]">
              <table className="w-full min-w-[600px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-black/8 dark:border-white/10">
                    <th className="px-6 py-4 font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Capability
                    </th>
                    <th className="px-6 py-4 font-semibold text-[#0F766E] dark:text-teal-400">
                      TrueTraffic
                    </th>
                    <th className="px-6 py-4 font-semibold text-[#374151] dark:text-[#D1D5DB]">
                      Better Stack
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 dark:divide-white/8">
                  {ROWS.map((row) => (
                    <tr key={row.feature} className="align-top">
                      <td className="px-6 py-4 font-medium text-[#111827] dark:text-white">
                        {row.feature}
                      </td>
                      <td className="px-6 py-4 text-[#374151] dark:text-[#E5E7EB]">
                        {row.truetraffic}
                      </td>
                      <td className="px-6 py-4 text-[#6B7280] dark:text-[#9CA3AF]">
                        {row.other}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 dark:border-white/[0.07]">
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
                href="/vs/bitly"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs Bitly
              </Link>
              <Link
                href="/vs/posthog"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                TrueTraffic vs PostHog
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
