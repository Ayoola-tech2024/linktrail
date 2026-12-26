import type { Metadata } from "next";
import Link from "next/link";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How TrueTraffic handles visitor analytics, cookieless session IDs, AI crawler logging, and data privacy.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-[#090D16]/90">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="TrueTraffic home">
            <TrueTrafficLogo size={28} />
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 19, 2026
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              1. Our Privacy-First Principle
            </h2>
            <p className="mt-2">
              TrueTraffic is built to give creators, store owners, founders, and
              developers accurate attribution without invasive surveillance. We
              collect only the minimal telemetry required to distinguish real
              human visits from automated crawlers and show plain-English
              session timelines.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              2. What TrueTraffic Collects
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Cookieless session ID:</strong> A random UUID stored in
                the visitor&apos;s browser{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  sessionStorage
                </code>{" "}
                to stitch pageviews and events within a single tab session.
              </li>
              <li>
                <strong>Attribution metadata:</strong> Referrer URL and
                hostname, campaign parameters (
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  utm_source
                </code>
                ,{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  utm_medium
                </code>
                ,{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  utm_campaign
                </code>
                ,{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  utm_term
                </code>
                ,{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  utm_content
                </code>
                , and{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  ref
                </code>
                ), and smart link slug clicked.
              </li>
              <li>
                <strong>Coarse location &amp; device class:</strong> City,
                region, and country resolved at the edge, plus device category
                (Desktop, Mobile, Tablet, or Bot).
              </li>
              <li>
                <strong>Engagement signals:</strong> Page path, scroll depth
                milestones (25%–100%), visible dwell duration, human-signal
                verification events (
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  human_verified
                </code>
                ), and explicit{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                  data-pl-event
                </code>{" "}
                interactions configured by the site owner.
              </li>
              <li>
                <strong>Bot &amp; AI crawler telemetry:</strong> User-Agent
                strings and datacenter network signals (such as edge ASN
                classification) used to silently log automated crawlers (e.g.,{" "}
                Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot) separately
                from human analytics.
              </li>
              <li>
                <strong>Account information:</strong> When you create a
                TrueTraffic account, we process your email address, display name,
                authentication credentials (managed via Neon Managed Better
                Auth), and optional Telegram/Discord alert destinations you
                choose to configure.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              3. What We Do Not Collect
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>No third-party advertising cookies or cross-site tracking.</li>
              <li>
                No invasive browser fingerprinting (canvas, WebGL, audio, or
                font enumeration).
              </li>
              <li>
                No raw IP address persistence in our analytics or crawler event
                tables.
              </li>
              <li>
                No keylogging, password capture, form input scraping, or session
                video recording.
              </li>
              <li>No selling or sharing of visitor or customer data with data brokers.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              4. User Data Ownership &amp; Controls
            </h2>
            <p className="mt-2">
              You retain full ownership of the links, event logs, and AI crawler
              intelligence generated in your workspace. You can export your
              analytics data as CSV or JSON, delete smart links at any time, and
              revoke personal MCP API keys from your dashboard. Personal API
              keys are stored strictly as cryptographic SHA-256 hashes.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              5. Subprocessors &amp; Infrastructure
            </h2>
            <p className="mt-2">
              TrueTraffic operates on Vercel (edge hosting &amp; serverless
              compute) and Neon (serverless PostgreSQL &amp; managed
              authentication). Optional real-time notifications are dispatched
              directly to the Telegram chat ID or Discord webhook URL you
              configure in your workspace settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              6. Contact
            </h2>
            <p className="mt-2">
              If you have privacy questions, deletion requests, or security
              concerns, please reach out via our GitHub repository at{" "}
              <a
                href="https://github.com/Ayoola-tech2024/trueTraffic"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                github.com/Ayoola-tech2024/trueTraffic
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-900/8 bg-white transition-colors dark:border-slate-800/80 dark:bg-slate-950">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
          <span>© 2026 TrueTraffic</span>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="font-medium text-slate-900 dark:text-slate-100"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Terms
            </Link>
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
          </div>
        </div>
      </footer>
    </div>
  );
}
