"use client";

import { useState } from "react";
import { buildAgentSetupPrompt } from "@/components/CopyAgentPromptButton";
import { McpPanel } from "@/components/McpPanel";

interface SetupEmbedTabProps {
  appOrigin: string;
  embedKey: string | null;
  copiedId: string | null;
  onCopy: (key: string, value: string) => void;
}

type PlatformId = "html" | "shopify" | "wordpress" | "nextjs" | "prompt";

const PLATFORMS: { id: PlatformId; label: string }[] = [
  { id: "html", label: "HTML / Carrd" },
  { id: "shopify", label: "Shopify" },
  { id: "wordpress", label: "WordPress" },
  { id: "nextjs", label: "Next.js" },
  { id: "prompt", label: "Copy AI Prompt" },
];

export function SetupEmbedTab({
  appOrigin,
  embedKey,
  copiedId,
  onCopy,
}: SetupEmbedTabProps) {
  const [platform, setPlatform] = useState<PlatformId>("html");

  const scriptUrl = embedKey
    ? `${appOrigin}/s.js?k=${embedKey}`
    : `${appOrigin}/s.js`;
  const basicTag = `<script src="${scriptUrl}" defer></script>`;
  const aiSetupPrompt = buildAgentSetupPrompt(scriptUrl);

  const snippets: Record<PlatformId, { title: string; hint: string; code: string }> = {
    html: {
      title: "HTML / Carrd / Webflow / Static Sites",
      hint: "Paste right before </head> or </body>. TrueTraffic automatically captures document.referrer, UTM params, scroll depth, dwell time, and verified human signals.",
      code: `${basicTag}

<!-- Optional: tag key buttons or outbound links -->
<a href="/pricing" data-pl-event="pricing_click">View Pricing</a>`,
    },
    shopify: {
      title: "Shopify Theme (theme.liquid)",
      hint: "In Shopify Admin → Online Store → Themes → Edit code → layout/theme.liquid, paste this snippet inside the <head> tag.",
      code: `<!-- TrueTraffic Human Attribution & AI Crawler Tracking -->
${basicTag}`,
    },
    wordpress: {
      title: "WordPress (Header Script)",
      hint: "Paste into your theme header (or a plugin like WPCode / Insert Headers and Footers) inside the sitewide <head> section.",
      code: `<!-- TrueTraffic Human Attribution & AI Crawler Tracking -->
${basicTag}`,
    },
    nextjs: {
      title: "Next.js (App Router, app/layout.tsx)",
      hint: "Add next/script to your root layout so TrueTraffic tracks client-side route transitions cleanly.",
      code: `import Script from "next/script";

// Inside your RootLayout return:
<Script
  src="${scriptUrl}"
  strategy="afterInteractive"
/>`,
    },
    prompt: {
      title: "AI Coding Agent Prompt (Cursor / Claude / v0 / Lovable)",
      hint: "Copy and paste this straight into your AI coding assistant. It includes your exact script URL and button-tagging instructions.",
      code: aiSetupPrompt,
    },
  };

  const active = snippets[platform];

  return (
    <div className="space-y-6">
      {/* Interactive Embed Snippet Generator */}
      <section
        data-tour="tour-embed"
        className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Website Embed Snippet Generator
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              One tiny script captures referrer/UTM attribution, verifies real human signals, and logs AI crawlers silently.
            </p>
          </div>
          <button
            type="button"
            id="copy-embed-btn"
            onClick={() => onCopy(`snippet-${platform}`, active.code)}
            className="inline-flex h-8 items-center rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            {copiedId === `snippet-${platform}`
              ? "Copied!"
              : platform === "prompt"
                ? "Copy AI Prompt"
                : "Copy Snippet"}
          </button>
        </div>

        {/* Platform Tabs */}
        <div
          role="tablist"
          aria-label="Embed platforms"
          className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-900/8 pb-3 dark:border-slate-800"
        >
          {PLATFORMS.map((item) => {
            const isActive = platform === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPlatform(item.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-800 ring-1 ring-teal-600/30 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/40"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2.5">
          <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {active.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {active.hint}
          </p>
          <pre className="max-h-[340px] overflow-auto rounded-lg bg-slate-950 px-4 py-3 font-mono text-xs leading-5 text-teal-300">
            <code>{active.code}</code>
          </pre>
        </div>

        {!embedKey && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            You are viewing as super-admin without a personal workspace UUID. To embed site-scoped tracking for a customer workspace, sign in with a standard workspace account so <code className="font-mono">?k=&lt;workspace_uuid&gt;</code> is appended automatically.
          </p>
        )}
      </section>

      {/* Enhanced MCP Panel */}
      <McpPanel appOrigin={appOrigin} defaultExpanded />
    </div>
  );
}
