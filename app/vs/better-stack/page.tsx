import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const APP_URL = "https://truetraffic.damisile.name.ng";

export const metadata: Metadata = {
  title: "TrueTraffic vs Better Stack",
  description:
    "Compare TrueTraffic and Better Stack for live Telegram/Discord alerts, uptime heartbeat checks, and real human visitor attribution.",
  alternates: {
    canonical: `${APP_URL}/vs/better-stack`,
  },
  openGraph: {
    title: "TrueTraffic vs Better Stack",
    description:
      "Compare TrueTraffic and Better Stack for uptime checks, real human visitor alerts, smart links, and silent AI crawler tracking.",
    url: `${APP_URL}/vs/better-stack`,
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

export default function VsBetterStackPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <MarketingHeader />
      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <span className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
          Comparison
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          TrueTraffic vs Better Stack
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Better Stack is built for enterprise SREs managing incident on-call rotations and log pipelines. TrueTraffic gives solo founders, stores, and indie teams uptime checks alongside real human visitor alerts, smart links, and AI crawler tracking in one $5/mo tool.
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="px-4 py-3">Feature</th>
                <th className="px-4 py-3">TrueTraffic</th>
                <th className="px-4 py-3">Better Stack</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-3 font-medium">Uptime &amp; latency checks</td>
                <td className="px-4 py-3 text-teal-600 dark:text-teal-400">Built in</td>
                <td className="px-4 py-3">Built in</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Verified human visitor alerts</td>
                <td className="px-4 py-3 text-teal-600 dark:text-teal-400">Yes (0-100 Human Score)</td>
                <td className="px-4 py-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Smart Links (/r/slug)</td>
                <td className="px-4 py-3 text-teal-600 dark:text-teal-400">Yes</td>
                <td className="px-4 py-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Silent AI crawler (AEO) logs</td>
                <td className="px-4 py-3 text-teal-600 dark:text-teal-400">Yes</td>
                <td className="px-4 py-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Starting price</td>
                <td className="px-4 py-3 font-semibold">$0 Free / $5 Pro</td>
                <td className="px-4 py-3">$29+/mo for teams</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
          >
            Start Free with TrueTraffic
          </Link>
          <Link
            href="/ai-visibility"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900"
          >
            Try AI Visibility Checker
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
