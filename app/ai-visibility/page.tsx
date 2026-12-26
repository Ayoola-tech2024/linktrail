"use client";

import { useState } from "react";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

interface CheckResult {
  origin: string;
  score: number;
  checks: {
    reachable: boolean;
    robotsTxt: boolean;
    allowsAiBots: boolean;
    sitemapXml: boolean;
    llmsTxt: boolean;
    jsonLd: boolean;
    canonicalAndOg: boolean;
  };
}

const CHECK_LABELS: Array<[keyof CheckResult["checks"], string, string]> = [
  ["reachable", "Site reachable", "Returns HTTP 200 over the public web."],
  ["robotsTxt", "robots.txt found", "Guides search and AI crawlers cleanly."],
  ["allowsAiBots", "AI crawlers allowed", "Does not block ChatGPT, Claude, or Perplexity."],
  ["sitemapXml", "sitemap.xml found", "Helps crawlers discover every public page."],
  ["llmsTxt", "llms.txt found", "Gives AI assistants a clean map of your site."],
  ["jsonLd", "Structured data", "JSON-LD markup for rich answers and context."],
  ["canonicalAndOg", "Canonical & Open Graph", "Clean link previews and canonical URLs."],
];

const FAQS = [
  {
    q: "What does the AI Visibility Checker test?",
    a: "It checks seven signals used by AI search engines: HTTP reachability, robots.txt, whether major AI crawlers are allowed, sitemap.xml, llms.txt, JSON-LD structured data, and canonical plus Open Graph tags.",
  },
  {
    q: "Is the AI Visibility Checker free?",
    a: "Yes. You can check any public domain free with no account required. If you want ongoing tracking of when AI crawlers actually visit your pages, sign up for a free TrueTraffic Starter workspace.",
  },
];

export default function AiVisibilityPage() {
  const [url, setUrl] = useState("https://truetraffic.damisile.name.ng");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-visibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Check failed");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while checking domain.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F7] text-[#111827] dark:bg-[#0B0D10] dark:text-[#F3F4F6]">
      <MarketingHeader activePath="/ai-visibility" />

      <main className="flex-1">
        <section className="px-5 pb-16 pt-16 sm:px-8 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-6xl dark:text-white">
              Can AI search engines read your site?
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-lg leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              Paste any domain to get a quick 0 to 100 readiness score across
              ChatGPT, Claude, Perplexity, Meta AI, and Google.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-3xl">
            <form
              onSubmit={handleCheck}
              className="flex flex-col gap-3 rounded-3xl border border-black/8 bg-white p-3 shadow-[0_24px_60px_-36px_rgba(17,24,39,0.2)] sm:flex-row sm:p-3.5 dark:border-white/10 dark:bg-[#13161B]"
            >
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://yourdomain.com"
                aria-label="Website URL to check"
                className="min-w-0 flex-1 rounded-2xl bg-[#FAF9F7] px-4 py-3 text-[15px] text-[#111827] outline-none ring-1 ring-transparent transition focus:bg-white focus:ring-[#0F766E]/40 dark:bg-[#0B0D10] dark:text-white dark:focus:bg-[#0B0D10] dark:focus:ring-teal-400/40"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#1F2937] disabled:opacity-60 dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
              >
                {loading ? "Checking..." : "Run free check"}
              </button>
            </form>

            {error && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            {result && (
              <div className="mt-10 rounded-3xl border border-black/8 bg-white p-7 sm:p-9 dark:border-white/10 dark:bg-[#13161B]">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/6 pb-6 dark:border-white/8">
                  <div className="min-w-0">
                    <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                      Checked domain
                    </p>
                    <p className="mt-1 break-all font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-white">
                      {result.origin}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-display text-5xl font-semibold tracking-tight text-[#0F766E] dark:text-teal-400">
                      {result.score}
                      <span className="text-xl font-normal text-[#9CA3AF]">
                        /100
                      </span>
                    </p>
                    <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      AI visibility score
                    </p>
                  </div>
                </div>

                <ul className="mt-2 divide-y divide-black/6 dark:divide-white/8">
                  {CHECK_LABELS.map(([key, title, note]) => {
                    const pass = result.checks[key];
                    return (
                      <li
                        key={key}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-[#111827] dark:text-white">
                            {title}
                          </p>
                          <p className="mt-0.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                            {note}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            pass
                              ? "bg-teal-50 text-[#0F766E] dark:bg-teal-500/12 dark:text-teal-300"
                              : "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                          }`}
                        >
                          {pass ? "Pass" : "Missing"}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F2F0EC] p-5 sm:p-6 dark:bg-[#111419]">
                  <p className="max-w-md text-sm leading-relaxed text-[#374151] dark:text-[#D1D5DB]">
                    Want to see every time Meta, OpenAI, Claude, or Perplexity
                    actually visits your pages without buzzing your phone?
                  </p>
                  <Link
                    href="/signup"
                    className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#111827] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-white dark:text-[#0B0D10] dark:hover:bg-neutral-200"
                  >
                    Track crawlers free
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="border-t border-black/[0.06] px-5 py-20 sm:px-8 sm:py-24 dark:border-white/[0.07]">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-3xl dark:text-white">
              Quick questions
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
                href="/ai-crawler-tracking"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                How silent AI crawler tracking works
              </Link>
              <Link
                href="/mcp"
                className="underline decoration-black/20 underline-offset-4 hover:text-[#111827] dark:decoration-white/25 dark:hover:text-white"
              >
                Query crawler logs via MCP
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
