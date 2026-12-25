"use client";

import { useState } from "react";
import { CopyAgentPromptButton } from "@/components/CopyAgentPromptButton";

interface CodeTabsProps {
  appDomain: string;
}

type TabId = "site" | "button" | "mcp";

const TABS: { id: TabId; label: string; note: string }[] = [
  {
    id: "site",
    label: "Website tag",
    note: "Paste once inside Shopify, WordPress, Webflow, Carrd, or Next.js.",
  },
  {
    id: "button",
    label: "Track a button",
    note: "Add one attribute to any button or link to get alerted when it is clicked.",
  },
  {
    id: "mcp",
    label: "AI & MCP",
    note: "Connect Cursor, Claude Desktop, or Windsurf to manage links and read stats.",
  },
];

export function CodeTabs({ appDomain }: CodeTabsProps) {
  const [active, setActive] = useState<TabId>("site");
  const [copied, setCopied] = useState(false);

  const snippets: Record<TabId, string> = {
    site: `<script src="https://${appDomain}/s.js" defer></script>`,
    button: `<button data-pl-event="add_to_cart">Add to Cart</button>
<a href="/resume.pdf" data-pl-event="download_cv">Download CV</a>`,
    mcp: `{
  "mcpServers": {
    "truetraffic": {
      "url": "https://${appDomain}/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}`,
  };

  const currentTab = TABS.find((t) => t.id === active) ?? TABS[0];
  const currentCode = snippets[active];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browsers.
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#12151A] text-neutral-100 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)] dark:border-white/10 dark:bg-[#13161B]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div
          role="tablist"
          aria-label="Integration examples"
          className="flex flex-wrap items-center gap-1"
        >
          {TABS.map((tab) => {
            const isSelected = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActive(tab.id);
                  setCopied(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-white/12 text-white"
                    : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-white/10"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="px-5 py-6 sm:px-6 sm:py-8">
        <pre className="overflow-x-auto font-mono text-[13px] leading-7 text-neutral-100 sm:text-sm">
          <code>{currentCode}</code>
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm text-neutral-400 sm:px-6">
        <span>{currentTab.note}</span>
        <CopyAgentPromptButton
          scriptUrl={`https://${appDomain}/s.js`}
          label="Copy AI setup prompt"
          className="inline-flex items-center font-medium text-teal-300 transition-colors hover:text-teal-200"
        />
      </div>
    </div>
  );
}
