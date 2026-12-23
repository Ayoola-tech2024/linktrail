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
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <MarketingHeader />
      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <div className="mb-10">
          <span className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
            Free AEO / GEO Tool
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            AI Visibility &amp; Crawler Readiness Checker
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Check if ChatGPT, Claude, Perplexity, Meta AI, and Google can cleanly read and index your site.
          </p>
        </div>

        <form
          onSubmit={handleCheck}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourdomain.com"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
          >
            {loading ? "Checking..." : "Check AI Visibility"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Target Domain
                </div>
                <div className="mt-1 text-lg font-bold">{result.origin}</div>
              </div>
              <div className="rounded-2xl bg-slate-900 px-5 py-3 text-center text-white dark:bg-teal-950">
                <div className="text-2xl font-extrabold text-teal-400">
                  {result.score} / 100
                </div>
                <div className="text-[11px] font-medium text-slate-300">
                  AI Visibility Score
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Site Reachable (HTTP 200)", result.checks.reachable],
                ["robots.txt Found", result.checks.robotsTxt],
                ["AI Crawlers Allowed", result.checks.allowsAiBots],
                ["sitemap.xml Found", result.checks.sitemapXml],
                ["llms.txt Found (AIO)", result.checks.llmsTxt],
                ["JSON-LD Structured Data", result.checks.jsonLd],
                ["Canonical & Open Graph Tags", result.checks.canonicalAndOg],
              ].map(([label, pass]) => (
                <div
                  key={String(label)}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
                >
                  <span>{label}</span>
                  <span
                    className={
                      pass
                        ? "font-semibold text-teal-600 dark:text-teal-400"
                        : "font-semibold text-amber-600 dark:text-amber-400"
                    }
                  >
                    {pass ? "Pass" : "Missing"}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/30">
              <p className="text-sm text-teal-900 dark:text-teal-200">
                Want to see every time Meta, OpenAI, Claude, or Perplexity actually crawls your pages?
              </p>
              <Link
                href="/signup"
                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-500"
              >
                Track Crawlers Free
              </Link>
            </div>
          </div>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}
