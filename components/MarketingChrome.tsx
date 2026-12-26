import Link from "next/link";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const GITHUB_URL = "https://github.com/Ayoola-tech2024/trueTraffic";
const APP_DOMAIN = "truetraffic.damisile.name.ng";

const HEADER_LINKS = [
  { href: "/#features", label: "Product", id: "nav-features" },
  { href: "/#pricing", label: "Pricing", id: "nav-pricing" },
  { href: "/ai-visibility", label: "AI Check", id: "nav-ai-check" },
  { href: "/mcp", label: "Developers", id: "nav-mcp" },
];

const FOOTER_PRODUCT_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/ai-visibility", label: "AI Visibility Checker" },
  { href: "/ai-crawler-tracking", label: "AI Crawler Log" },
  { href: "/mcp", label: "MCP Server" },
];

const FOOTER_COMPARE_LINKS = [
  { href: "/vs/bitly", label: "vs Bitly" },
  { href: "/vs/posthog", label: "vs PostHog" },
  { href: "/vs/better-stack", label: "vs Better Stack" },
];

const FOOTER_LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy", plainAnchor: false },
  { href: "/terms", label: "Terms", plainAnchor: false },
  { href: "/llms.txt", label: "llms.txt", plainAnchor: true },
  { href: "/llms-full.txt", label: "llms-full.txt", plainAnchor: true },
];

export function MarketingHeader({ activePath }: { activePath?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FAF9F7]/85 backdrop-blur-md transition-colors dark:border-white/[0.07] dark:bg-[#0B0D10]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" id="nav-logo" aria-label="TrueTraffic home" className="shrink-0">
          <TrueTrafficLogo size={28} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-[15px] font-medium text-[#4B5563] md:flex dark:text-[#9CA3AF]"
        >
          {HEADER_LINKS.map((link) => {
            const isActive =
              activePath === link.href ||
              (link.href === "/mcp" && activePath === "/ai-crawler-tracking");

            return (
              <Link
                key={link.href}
                href={link.href}
                id={link.id}
                className={
                  isActive
                    ? "text-[#111827] transition-colors dark:text-white"
                    : "transition-colors hover:text-[#111827] dark:hover:text-white"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/login"
            id="nav-login"
            className="hidden h-9 items-center rounded-full px-3.5 text-sm font-medium text-[#374151] transition-colors hover:text-[#111827] sm:inline-flex dark:text-[#D1D5DB] dark:hover:text-white"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            id="nav-get-started"
            className="inline-flex h-9 items-center rounded-full bg-[#111827] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
          >
            Start free
          </Link>

          <details className="relative md:hidden">
            <summary
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-black/10 bg-white text-[#374151] hover:bg-neutral-50 dark:border-white/10 dark:bg-[#13161B] dark:text-[#E5E7EB]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-black/10 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#13161B]">
              {HEADER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#374151] hover:bg-[#F2F0EC] dark:text-[#E5E7EB] dark:hover:bg-white/8"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/vs/posthog"
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#374151] hover:bg-[#F2F0EC] dark:text-[#E5E7EB] dark:hover:bg-white/8"
              >
                Compare tools
              </Link>
              <div className="my-1.5 border-t border-black/6 dark:border-white/8" />
              <Link
                href="/login"
                className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F2F0EC] dark:text-white dark:hover:bg-white/8"
              >
                Sign in
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl px-3.5 py-2.5 text-sm text-[#6B7280] hover:bg-[#F2F0EC] dark:text-[#9CA3AF] dark:hover:bg-white/8"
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
    <footer className="border-t border-black/[0.06] bg-[#FAF9F7] transition-colors dark:border-white/[0.07] dark:bg-[#0B0D10]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" aria-label="TrueTraffic home">
              <TrueTrafficLogo size={26} />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
              Short links, real visitor timelines, and quiet bot filtering for
              people who want honest numbers.
            </p>
            <p className="mt-4 text-xs text-[#9CA3AF] dark:text-[#6B7280]">
              {APP_DOMAIN}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                Product
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                {FOOTER_PRODUCT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#111827] dark:hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                Compare
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                {FOOTER_COMPARE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#111827] dark:hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                More
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                {FOOTER_LEGAL_LINKS.map((link) => (
                  <li key={link.href}>
                    {link.plainAnchor ? (
                      <a
                        href={link.href}
                        className="transition-colors hover:text-[#111827] dark:hover:text-white"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-[#111827] dark:hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
                <li>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#111827] dark:hover:text-white"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
