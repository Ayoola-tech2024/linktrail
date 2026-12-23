import Link from "next/link";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/linktrail";
const APP_DOMAIN = "truetraffic.damisile.name.ng";

const HEADER_LINKS = [
  { href: "/#features", label: "Features", id: "nav-features" },
  { href: "/mcp", label: "MCP", id: "nav-mcp" },
  { href: "/ai-crawler-tracking", label: "AI Crawlers", id: "nav-ai-crawlers" },
  { href: "/vs/posthog", label: "Compare", id: "nav-compare" },
  { href: "/#pricing", label: "Pricing", id: "nav-pricing" },
];

const FOOTER_PRODUCT_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/mcp", label: "MCP Server" },
  { href: "/ai-crawler-tracking", label: "AI Crawlers" },
];

const FOOTER_COMPARE_LINKS = [
  { href: "/vs/posthog", label: "TrueTraffic vs PostHog" },
  { href: "/vs/bitly", label: "TrueTraffic vs Bitly" },
];

const FOOTER_LEGAL_LINKS = [
  { href: "/llms.txt", label: "llms.txt", external: false, plainAnchor: true },
  {
    href: "/llms-full.txt",
    label: "llms-full.txt",
    external: false,
    plainAnchor: true,
  },
  { href: "/privacy", label: "Privacy", external: false, plainAnchor: false },
  { href: "/terms", label: "Terms", external: false, plainAnchor: false },
];

export function MarketingHeader({ activePath }: { activePath?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-[#090D16]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" id="nav-logo" aria-label="TrueTraffic home">
          <TrueTrafficLogo size={30} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-400"
        >
          {HEADER_LINKS.map((link) => {
            const isActive =
              activePath === link.href ||
              (link.href === "/vs/posthog" &&
                (activePath === "/vs/posthog" || activePath === "/vs/bitly"));

            return (
              <Link
                key={link.href}
                href={link.href}
                id={link.id}
                className={
                  isActive
                    ? "text-teal-700 transition-colors hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                    : "transition-colors hover:text-slate-900 dark:hover:text-slate-50"
                }
              >
                {link.label}
              </Link>
            );
          })}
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
            Start Free
          </Link>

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
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-900/10 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              {HEADER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/vs/bitly"
                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                TrueTraffic vs Bitly
              </Link>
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
                GitHub
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-900/8 bg-white transition-colors dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" aria-label="TrueTraffic home">
              <TrueTrafficLogo size={26} />
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-6 text-slate-500 dark:text-slate-400">
              {APP_DOMAIN} · Smart links, verified human attribution, and
              silent AI crawler intelligence for creators, stores, founders, and
              developers.
            </p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              GitHub Repository
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Product
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                {FOOTER_PRODUCT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Compare
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                {FOOTER_COMPARE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                AI &amp; Legal
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                {FOOTER_LEGAL_LINKS.map((link) => (
                  <li key={link.href}>
                    {link.plainAnchor ? (
                      <a
                        href={link.href}
                        className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
