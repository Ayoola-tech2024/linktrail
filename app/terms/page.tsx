import type { Metadata } from "next";
import Link from "next/link";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions for using TrueTraffic smart links, analytics, AI crawler intelligence, and MCP API keys.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 19, 2026
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing or using TrueTraffic (&ldquo;the Service&rdquo;),
              including our smart link redirect engine, tracking script (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                /s.js
              </code>
              ), dashboard, AI crawler intelligence, and Remote MCP Server (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                /api/mcp
              </code>
              ), you agree to be bound by these Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              2. Account &amp; API Key Responsibilities
            </h2>
            <p className="mt-2">
              You are responsible for maintaining the security of your account
              credentials and any personal API keys generated for MCP or
              programmatic access. Never commit raw API keys to public
              repositories. If you suspect a key has been compromised, revoke it
              immediately from the dashboard.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              3. Acceptable Use
            </h2>
            <p className="mt-2">You agree not to use TrueTraffic to:</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Create smart links redirecting to phishing pages, malware,
                illegal content, or deceptive destinations.
              </li>
              <li>
                Attempt to circumvent rate limits, spoof visitor telemetry, or
                access another user&apos;s workspace data.
              </li>
              <li>
                Use the tracking script to harvest passwords, payment details,
                or sensitive personal form inputs.
              </li>
              <li>
                Disrupt or degrade the availability of the ingestion, redirect,
                or MCP endpoints.
              </li>
            </ul>
            <p className="mt-2">
              We reserve the right to disable offending links or suspend
              accounts that violate acceptable use without prior notice.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              4. Plans, Quotas &amp; Billing
            </h2>
            <p className="mt-2">
              TrueTraffic offers a <strong>Free</strong> plan ($0 / ₦0) and a{" "}
              <strong>Pro</strong> plan ($5/month or ₦5,000/month) with higher
              smart link limits, monthly human event quotas, extended retention,
              and advanced alerting features. Plan limits and pricing may evolve
              with advance notice to active subscribers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              5. Your Data
            </h2>
            <p className="mt-2">
              You retain ownership of all destination URLs, event records, and
              crawler intelligence stored in your workspace. By using the
              Service, you grant TrueTraffic a limited license to store, process,
              and display this data solely to operate and improve your account.
              See our{" "}
              <Link
                href="/privacy"
                className="font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Privacy Policy
              </Link>{" "}
              for details on data handling.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              6. Availability &amp; Disclaimer
            </h2>
            <p className="mt-2">
              The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis. While we aim for high reliability, we do
              not guarantee uninterrupted access, 100% bot classification
              accuracy, or delivery of third-party Telegram/Discord webhook
              notifications. To the maximum extent permitted by law, TrueTraffic
              is not liable for indirect or consequential damages arising from
              your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              7. Changes &amp; Contact
            </h2>
            <p className="mt-2">
              We may update these Terms from time to time. Continued use of
              TrueTraffic after updates take effect constitutes acceptance of the
              revised Terms. Questions may be directed to{" "}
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
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="font-medium text-slate-900 dark:text-slate-100"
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
