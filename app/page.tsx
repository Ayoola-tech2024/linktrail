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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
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
              href="/admin"
              id="nav-admin"
              className="inline-flex h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3.5 text-sm font-medium text-slate-800 transition-all hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Admin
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
              href="#quickstart"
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
                Dub.co + PostHog Hybrid · {APP_DOMAIN}
              </p>
              <h1 className="animate-fade-up-delay-1 mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1] dark:text-slate-50">
                See the full story after every click.
              </h1>
              <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
                Built for online stores, affiliates, creators, and product
                teams—not just developers. LinkTrail pairs branded smart links
                with a 1.9 KB privacy-safe script, turning every click into a
                plain-English visitor timeline with zero complex setup.
              </p>

              <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#quickstart"
                  id="hero-quickstart-cta"
                  data-pl-event="cta_quickstart"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  Start in 60 Seconds
                </a>
                <a
                  href={GITHUB_URL}
                  id="hero-github-cta"
                  data-pl-event="cta_github"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-all hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View Repository
                </a>
              </div>

              <dl className="animate-fade-up-delay-3 mt-10 grid grid-cols-3 gap-6 border-t border-slate-900/8 pt-6 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Embed footprint
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ~2 KB
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Redirect status
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    HTTP 307
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Bot filtering
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Built-in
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
                Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Three lightweight pieces, end-to-end visibility.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                No heavy analytics SDKs, no fragile UTM spreadsheets, and no
                broken 1x1 tracking pixels.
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
                Platform Reality Check
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                Built for how external platforms actually work.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Closed social networks and email clients block scripts and proxy
                images. LinkTrail adapts to each surface cleanly.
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
                  <a
                    href={GITHUB_URL}
                    id="quickstart-docs-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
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
