import { LinkTrailLogo } from "@/components/Logo";
import { SessionPreview } from "@/components/SessionPreview";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/linktrail";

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
  { phase: "02", title: "Database Schema & Indexes", status: "Next" },
  { phase: "03", title: "Smart Redirect Engine", status: "Planned" },
  { phase: "04", title: "Bot Filtering & Alerts", status: "Planned" },
  { phase: "05", title: "Event Ingestion API", status: "Planned" },
  { phase: "06", title: "2 KB Embed Script (t.js)", status: "Planned" },
  { phase: "07", title: "Auth & Security Hardening", status: "Planned" },
  { phase: "08", title: "Minimalist /admin Dashboard", status: "Planned" },
  { phase: "09", title: "Custom Domain & Live Integration", status: "Planned" },
  { phase: "10", title: "Open-Source & SaaS Packaging", status: "Planned" },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" id="nav-logo" aria-label="LinkTrail home">
            <LinkTrailLogo size={30} />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#how-it-works"
              id="nav-how-it-works"
              className="transition-colors hover:text-slate-900"
            >
              How it works
            </a>
            <a
              href="#channels"
              id="nav-channels"
              className="transition-colors hover:text-slate-900"
            >
              Channels
            </a>
            <a
              href="#quickstart"
              id="nav-quickstart"
              className="transition-colors hover:text-slate-900"
            >
              Quickstart
            </a>
            <a
              href="#roadmap"
              id="nav-roadmap"
              className="transition-colors hover:text-slate-900"
            >
              Roadmap
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={GITHUB_URL}
              id="nav-github"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              GitHub
            </a>
            <a
              href="#quickstart"
              id="nav-get-started"
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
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
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700">
                Dub.co + PostHog Hybrid
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]">
                See the full story after every click.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Standard link shorteners stop counting at the redirect. LinkTrail
                pairs branded smart links with a 2 KB embed script—stitching
                every outbound click to scroll depth, dwell time, and key
                actions in one plain-English timeline.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#quickstart"
                  id="hero-quickstart-cta"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                >
                  Self-Host with Next.js
                </a>
                <a
                  href={GITHUB_URL}
                  id="hero-github-cta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
                >
                  View Repository
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-900/8 pt-6">
                <div>
                  <dt className="text-xs text-slate-500">Embed footprint</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    ~2 KB
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Redirect status</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    HTTP 307
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Bot filtering</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    Built-in
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <SessionPreview />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-900/8 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700">
                Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Three lightweight pieces, end-to-end visibility.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                No heavy analytics SDKs, no fragile UTM spreadsheets, and no
                broken 1x1 tracking pixels.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-xl border border-slate-900/10 bg-[#FAFAF9] p-6 transition-shadow hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-teal-700">
                        {item.step}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {item.endpoint}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Reality Check */}
        <section id="channels" className="border-t border-slate-900/8 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700">
                Platform Reality Check
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Built for how external platforms actually work.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Closed social networks and email clients block scripts and proxy
                images. LinkTrail adapts to each surface cleanly.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-xl border border-slate-900/10 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-900/8 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Surface / Channel</th>
                      <th className="px-5 py-3.5">Platform Constraint</th>
                      <th className="px-5 py-3.5">LinkTrail Strategy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/8">
                    {CHANNELS.map((row) => (
                      <tr key={row.surface} className="align-top">
                        <td className="px-5 py-4 font-medium text-slate-900 whitespace-nowrap">
                          {row.surface}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {row.constraint}
                        </td>
                        <td className="px-5 py-4 text-slate-700">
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
          className="border-t border-slate-900/8 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700">
                  Drop-In Integration
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  One script tag. Zero build-step lock-in.
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  Works with Next.js, static HTML, Vite, Webflow, Shopify, or
                  Carrd. Tag key buttons declaratively or call{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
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
                    className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    Read Setup Guide
                  </a>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-slate-400">
                      1. Embed once in your site &lt;head&gt;
                    </span>
                    <span className="font-mono text-[11px] text-teal-400">
                      HTML / Next.js
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{`<script src="https://go.yourdomain.com/t.js" defer></script>`}</code>
                  </pre>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-900/12 bg-slate-950 text-slate-100">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <span className="font-mono text-xs text-slate-400">
                      2. Track high-intent clicks declaratively or via JS
                    </span>
                    <span className="font-mono text-[11px] text-teal-400">
                      DOM / JS API
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{`<!-- Declarative DOM attribute -->
<a href="/resume.pdf" data-pl-event="download_cv">Download CV</a>

<!-- Programmatic tracking -->
<script>
  window.linktrail?.track("pricing_viewed", { plan: "pro" });
</script>`}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10-Phase Build Roadmap */}
        <section id="roadmap" className="border-t border-slate-900/8 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700">
                  10-Phase Build Plan
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Built in the open, phase by phase.
                </h2>
              </div>
              <a
                href={GITHUB_URL}
                id="roadmap-github-link"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-teal-700 hover:text-teal-800"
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
                    className={`rounded-xl border p-4 ${
                      isDone
                        ? "border-teal-600/30 bg-white"
                        : "border-slate-900/10 bg-white/70"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-400">
                        Phase {item.phase}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                          isDone
                            ? "bg-teal-50 text-teal-700"
                            : isNext
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium text-slate-900">
                      {item.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900/8 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LinkTrailLogo size={24} />
            <span className="text-xs text-slate-500">
              Unified link routing &amp; behavioral analytics.
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <a href="#how-it-works" className="hover:text-slate-900">
              Architecture
            </a>
            <a href="#quickstart" className="hover:text-slate-900">
              Quickstart
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
