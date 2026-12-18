"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardTour } from "@/components/DashboardTour";
import { buildAgentSetupPrompt } from "@/components/CopyAgentPromptButton";
import { LinkTrailLogo } from "@/components/Logo";
import { McpPanel } from "@/components/McpPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { SessionNarrative } from "@/lib/timeline";

export interface AdminLinkRow {
  id: string;
  slug: string;
  destination_url: string;
  source_tag: string;
  notify_on_click: boolean;
  created_at: string;
  click_count: number;
}

export interface AdminStats {
  humanVisitors: number;
  humanEvents: number;
  botsFiltered: number;
  topSources: { name: string; count: number }[];
  topPages: { path: string; count: number }[];
}

interface AdminDashboardProps {
  initialLinks: AdminLinkRow[];
  stats: AdminStats;
  sessions: SessionNarrative[];
  appOrigin: string;
  workspaceLabel?: string;
  embedKey?: string | null;
}

const PRESETS = [
  { label: "Online Store", slug: "shop-drop", source: "store" },
  { label: "Affiliate", slug: "partner-deal", source: "affiliate" },
  { label: "LinkedIn Bio", slug: "li", source: "linkedin" },
  { label: "GitHub README", slug: "gh", source: "github" },
  { label: "Email Signature", slug: "email", source: "email" },
  { label: "CV / Resume", slug: "cv", source: "cv" },
];

export function AdminDashboard({
  initialLinks,
  stats,
  sessions,
  appOrigin,
  workspaceLabel = "Admin",
  embedKey = null,
}: AdminDashboardProps) {
  const router = useRouter();
  const [links, setLinks] = useState<AdminLinkRow[]>(initialLinks);
  const [slug, setSlug] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [sourceTag, setSourceTag] = useState("store");
  const [notifyOnClick, setNotifyOnClick] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDestination, setEditDestination] = useState("");
  const [tourOpen, setTourOpen] = useState(false);
  const [showEmbedCode, setShowEmbedCode] = useState(false);
  const [linkQuery, setLinkQuery] = useState("");
  const [timelineQuery, setTimelineQuery] = useState("");
  const [timelineFilter, setTimelineFilter] = useState<
    "all" | "conversions" | "clicks"
  >("all");
  const [timelinePage, setTimelinePage] = useState(1);
  const [expandedSessions, setExpandedSessions] = useState<Record<string, boolean>>({});

  const SESSIONS_PER_PAGE = 6;
  const tourStorageKey = `linktrail-tour-done-${embedKey || "admin"}`;

  const filteredLinks = links.filter((link) => {
    const q = linkQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      link.slug.toLowerCase().includes(q) ||
      link.destination_url.toLowerCase().includes(q) ||
      link.source_tag.toLowerCase().includes(q)
    );
  });

  const filteredSessions = sessions.filter((session) => {
    if (timelineFilter === "conversions" && !session.hasConversion) return false;
    if (timelineFilter === "clicks" && !session.hasLinkClick) return false;
    const q = timelineQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      session.location.toLowerCase().includes(q) ||
      session.source.toLowerCase().includes(q) ||
      session.device.toLowerCase().includes(q) ||
      session.items.some((item) => item.sentence.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE)
  );
  const safePage = Math.min(timelinePage, totalPages);
  const paginatedSessions = filteredSessions.slice(
    (safePage - 1) * SESSIONS_PER_PAGE,
    safePage * SESSIONS_PER_PAGE
  );

  const toggleSessionExpand = (id: string) => {
    setExpandedSessions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (!localStorage.getItem(tourStorageKey)) {
          setTourOpen(true);
        }
      } catch {}
    }, 350);
    return () => window.clearTimeout(timer);
  }, [tourStorageKey]);

  const closeTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem(tourStorageKey, "1");
    } catch {}
  };

  const scriptUrl = embedKey
    ? `${appOrigin}/s.js?k=${embedKey}`
    : `${appOrigin}/s.js`;
  const embedSnippet = `<script src="${scriptUrl}" defer></script>`;
  const aiSetupPrompt = buildAgentSetupPrompt(scriptUrl);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {}
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setSlug(preset.slug);
    setSourceTag(preset.source);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug.trim(),
          destination_url: destinationUrl.trim(),
          source_tag: sourceTag.trim(),
          notify_on_click: notifyOnClick,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        link?: AdminLinkRow;
        error?: string;
      };

      if (!res.ok || !data.link) {
        setFormError(data.error || "Could not create link");
        setCreating(false);
        return;
      }

      setLinks((prev) => [data.link!, ...prev]);
      setSlug("");
      setDestinationUrl("");
      setCreating(false);
      router.refresh();
    } catch {
      setFormError("Network error while creating link");
      setCreating(false);
    }
  };

  const handleToggleNotify = async (link: AdminLinkRow) => {
    const next = !link.notify_on_click;
    setLinks((prev) =>
      prev.map((item) =>
        item.id === link.id ? { ...item, notify_on_click: next } : item
      )
    );

    const res = await fetch(`/api/links/${link.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notify_on_click: next }),
    });

    if (!res.ok) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === link.id ? { ...item, notify_on_click: !next } : item
        )
      );
    }
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editDestination.trim();
    if (!trimmed) return;

    const res = await fetch(`/api/links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination_url: trimmed }),
    });

    if (res.ok) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, destination_url: trimmed } : item
        )
      );
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLinks((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    }
  };

  const handleLogout = async () => {
    try {
      const { authClient } = await import("@/lib/auth/client");
      await authClient.signOut();
    } catch {}
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900 dark:bg-[#090D16] dark:text-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090D16]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="LinkTrail home">
              <LinkTrailLogo size={28} />
            </Link>
            <span className="rounded bg-slate-900/6 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {workspaceLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="admin-tour-btn"
              onClick={() => setTourOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-600/30 bg-teal-50 px-3 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
            >
              Tour
            </button>
            <ThemeToggle />
            <button
              type="button"
              id="admin-refresh-btn"
              onClick={() => router.refresh()}
              className="hidden h-9 items-center rounded-lg border border-slate-900/12 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Refresh
            </button>
            <button
              type="button"
              id="admin-logout-btn"
              onClick={handleLogout}
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Overview KPI Strip */}
        <section aria-label="Overview metrics" data-tour="tour-kpi">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Human Visitors
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {stats.humanVisitors}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Human Events
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {stats.humanEvents}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Active Smart Links
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold text-teal-700 dark:text-teal-400">
                {links.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Bots Filtered
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-500 dark:text-slate-400">
                {stats.botsFiltered}
              </p>
            </div>
          </div>

          {(stats.topSources.length > 0 || stats.topPages.length > 0) && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Top Traffic Sources
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {stats.topSources.length === 0 ? (
                    <span className="text-xs text-slate-400">No clicks yet</span>
                  ) : (
                    stats.topSources.map((s) => (
                      <span
                        key={s.name}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-900/10 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                      >
                        {s.name}
                        <span className="font-mono text-teal-700 dark:text-teal-400">
                          {s.count}
                        </span>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Top Landing Pages
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {stats.topPages.length === 0 ? (
                    <span className="text-xs text-slate-400">No pageviews yet</span>
                  ) : (
                    stats.topPages.map((p) => (
                      <span
                        key={p.path}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-900/10 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                      >
                        {p.path}
                        <span className="text-teal-700 dark:text-teal-400">
                          {p.count}
                        </span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 1-Click Embed Snippet */}
        <section
          data-tour="tour-embed"
          className="rounded-xl border border-slate-900/10 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                1-Click Website Embed Script
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Paste into Shopify, WordPress, Webflow, Carrd, or Next.js to track scrolls and clicks.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmbedCode((prev) => !prev)}
                className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {showEmbedCode ? "Hide code" : "Show code"}
              </button>
              <button
                type="button"
                id="copy-ai-prompt-btn"
                onClick={() => copyText("prompt", aiSetupPrompt)}
                className="inline-flex h-8 items-center rounded-lg border border-teal-600/30 bg-teal-50 px-3 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
              >
                {copiedId === "prompt" ? "Prompt Copied!" : "Copy AI Prompt"}
              </button>
              <button
                type="button"
                id="copy-embed-btn"
                onClick={() => copyText("embed", embedSnippet)}
                className="inline-flex h-8 items-center rounded-lg border border-slate-900/12 bg-slate-50 px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {copiedId === "embed" ? "Copied!" : "Copy Script Tag"}
              </button>
            </div>
          </div>
          {showEmbedCode && (
            <div className="mt-3 space-y-2.5">
              <pre className="overflow-x-auto rounded-lg bg-slate-950 px-4 py-2.5 font-mono text-xs text-teal-300">
                <code>{embedSnippet}</code>
              </pre>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Building with Cursor, Claude, ChatGPT, v0, or Lovable? Click{" "}
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  Copy AI Prompt
                </strong>{" "}
                and paste it straight into your agent—it includes your exact script URL and button-tagging instructions.
              </p>
            </div>
          )}
        </section>

        {/* Connect AI Agents (MCP Server) — available for personal workspaces */}
        {embedKey && <McpPanel appOrigin={appOrigin} />}

        {/* Create Smart Link + Links Manager */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div
              data-tour="tour-create-link"
              className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
            >
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Create Smart Link
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Turn any long page address into a clean short link that tracks where visitors come from. Tap an example below to pre-fill the name and label:
              </p>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.slug}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-md border border-slate-900/10 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-teal-600/40 hover:text-teal-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-teal-500/40 dark:hover:text-teal-400"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleCreate} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="link-slug"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    1. Your short link name
                  </label>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    The ending of the link you&apos;ll share. Use letters, numbers, or dashes (no spaces).
                  </p>
                  <div className="mt-1.5 flex items-center rounded-lg border border-slate-900/15 bg-white px-3 dark:border-slate-700 dark:bg-slate-950">
                    <span className="font-mono text-xs text-slate-400">/r/</span>
                    <input
                      id="link-slug"
                      type="text"
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="shop-drop"
                      className="w-full bg-transparent py-2 pl-1 font-mono text-sm text-slate-900 outline-none dark:text-slate-100"
                    />
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-teal-700 dark:text-teal-400">
                    Preview: {appOrigin}/r/{slug.trim() || "shop-drop"}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="link-destination"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    2. Where should it send people?
                  </label>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Paste the full web address you want visitors to open (your store, product, portfolio, or resume).
                  </p>
                  <input
                    id="link-destination"
                    type="url"
                    required
                    value={destinationUrl}
                    onChange={(e) => setDestinationUrl(e.target.value)}
                    placeholder="https://yourstore.com/product"
                    className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="link-source"
                    className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    3. Where will you share this link?
                  </label>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    A quick label so your timeline knows which app sent the visitor (e.g. instagram, whatsapp, linkedin, email).
                  </p>
                  <input
                    id="link-source"
                    type="text"
                    required
                    value={sourceTag}
                    onChange={(e) => setSourceTag(e.target.value)}
                    placeholder="instagram"
                    className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-lg border border-slate-900/8 bg-slate-50/70 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={notifyOnClick}
                    onChange={(e) => setNotifyOnClick(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-600"
                  />
                  <span>
                    <span className="block font-medium text-slate-800 dark:text-slate-200">
                      Ping me when someone clicks
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Sends a Telegram / Discord alert for real humans only (preview bots ignored).
                    </span>
                  </span>
                </label>

                {formError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  id="create-link-submit"
                  disabled={creating}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  {creating ? "Creating..." : "Create Smart Link"}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              data-tour="tour-links-list"
              className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Smart Links
                  </h2>
                  <span className="font-mono text-xs text-slate-400">
                    {filteredLinks.length}
                  </span>
                </div>
                {links.length > 0 && (
                  <input
                    type="search"
                    value={linkQuery}
                    onChange={(e) => setLinkQuery(e.target.value)}
                    placeholder="Filter links..."
                    aria-label="Filter smart links"
                    className="h-8 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3 text-xs text-slate-900 outline-none focus:border-teal-600 sm:w-48 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                )}
              </div>

              {links.length === 0 ? (
                <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  No links yet. Create your first Smart Link on the left!
                </p>
              ) : filteredLinks.length === 0 ? (
                <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  No links match &ldquo;{linkQuery}&rdquo;.
                </p>
              ) : (
                <ul className="mt-4 max-h-[380px] divide-y divide-slate-900/8 overflow-y-auto pr-1 dark:divide-slate-800">
                  {filteredLinks.map((link) => {
                    const fullUrl = `${appOrigin}/r/${link.slug}`;
                    const isEditing = editingId === link.id;
                    return (
                      <li key={link.id} className="py-4 first:pt-2 last:pb-0">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-400">
                                /r/{link.slug}
                              </span>
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {link.source_tag}
                              </span>
                              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                {link.click_count} human clicks
                              </span>
                            </div>

                            {isEditing ? (
                              <div className="mt-2 flex items-center gap-2">
                                <input
                                  type="url"
                                  value={editDestination}
                                  onChange={(e) =>
                                    setEditDestination(e.target.value)
                                  }
                                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(link.id)}
                                  className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-teal-500 dark:text-slate-950"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="rounded-md px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                → {link.destination_url}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyText(link.id, fullUrl)}
                              className="rounded-md border border-slate-900/10 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {copiedId === link.id ? "Copied!" : "Copy"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleNotify(link)}
                              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                link.notify_on_click
                                  ? "border-teal-600/30 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300"
                                  : "border-slate-900/10 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                              }`}
                            >
                              {link.notify_on_click ? "Alerts On" : "Alerts Off"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(link.id);
                                setEditDestination(link.destination_url);
                              }}
                              className="rounded-md px-2 py-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(link.id)}
                              className="rounded-md px-2 py-1 text-xs text-red-600 hover:text-red-700 dark:text-red-400"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Plain-English Sessions Timeline */}
        <section
          data-tour="tour-timelines"
          className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Plain-English Visitor Timelines
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Consecutive scrolls &amp; read time are merged automatically so each visit stays easy to scan.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {filteredSessions.length} session{filteredSessions.length === 1 ? "" : "s"}
            </span>
          </div>

          {sessions.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-900/8 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "clicks", label: "Smart Links" },
                    { id: "conversions", label: "Actions" },
                  ] as const
                ).map((chip) => {
                  const active = timelineFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setTimelineFilter(chip.id);
                        setTimelinePage(1);
                      }}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                          : "border border-slate-900/10 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-100"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <input
                type="search"
                value={timelineQuery}
                onChange={(e) => {
                  setTimelineQuery(e.target.value);
                  setTimelinePage(1);
                }}
                placeholder="Search city, source, or page..."
                aria-label="Search visitor timelines"
                className="h-8 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3 text-xs text-slate-900 outline-none focus:border-teal-600 sm:w-56 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          )}

          {sessions.length === 0 ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No visitor sessions recorded yet. Share one of your Smart Links or embed <code className="font-mono">/s.js</code> to see live timelines here.
            </p>
          ) : paginatedSessions.length === 0 ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No sessions match your current filter.
            </p>
          ) : (
            <>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {paginatedSessions.map((session) => {
                  const isExpanded = Boolean(expandedSessions[session.sessionId]);
                  const PREVIEW_COUNT = 3;
                  const visibleItems = isExpanded
                    ? session.items
                    : session.items.slice(0, PREVIEW_COUNT);
                  const hiddenCount = Math.max(
                    0,
                    session.items.length - PREVIEW_COUNT
                  );

                  return (
                    <div
                      key={session.sessionId}
                      className="flex flex-col rounded-xl border border-slate-900/8 bg-[#FAFAF9] p-4 dark:border-slate-800 dark:bg-slate-950/70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-2.5 text-xs dark:border-slate-800">
                        <div className="min-w-0">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {session.location}
                          </span>
                          <span className="ml-1.5 text-slate-400">
                            · {session.device} · {session.lastTime}
                          </span>
                        </div>
                        <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-medium text-teal-700 dark:bg-teal-950/80 dark:text-teal-300">
                          {session.source}
                        </span>
                      </div>

                      {/* Quick scan summary pills */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                        <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {session.rawEventCount} events
                        </span>
                        {session.maxScroll > 0 && (
                          <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {session.maxScroll}% scroll
                          </span>
                        )}
                        {session.totalDwellLabel && (
                          <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {session.totalDwellLabel} read
                          </span>
                        )}
                        {session.hasConversion && (
                          <span className="rounded bg-teal-500/15 px-1.5 py-0.5 font-medium text-teal-700 dark:text-teal-300">
                            Action taken
                          </span>
                        )}
                      </div>

                      <ol className="mt-3 space-y-2">
                        {visibleItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start gap-2.5 text-xs"
                          >
                            <span className="mt-0.5 shrink-0 font-mono text-slate-400 dark:text-slate-500">
                              {item.time}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={
                                  item.isConversion
                                    ? "font-semibold text-teal-700 dark:text-teal-300"
                                    : "text-slate-700 dark:text-slate-200"
                                }
                              >
                                {item.sentence}
                              </p>
                              {item.detail && (
                                <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                  {item.detail}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>

                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleSessionExpand(session.sessionId)}
                          className="mt-3 self-start text-xs font-medium text-teal-700 transition-colors hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                        >
                          {isExpanded
                            ? "Show less"
                            : `Show ${hiddenCount} more step${hiddenCount === 1 ? "" : "s"}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-900/8 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span>
                    Showing {(safePage - 1) * SESSIONS_PER_PAGE + 1}–
                    {Math.min(
                      safePage * SESSIONS_PER_PAGE,
                      filteredSessions.length
                    )}{" "}
                    of {filteredSessions.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setTimelinePage((p) => Math.max(1, p - 1))}
                      className="rounded-md border border-slate-900/12 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Prev
                    </button>
                    <span className="font-mono">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setTimelinePage((p) => Math.min(totalPages, p + 1))
                      }
                      className="rounded-md border border-slate-900/12 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <DashboardTour open={tourOpen} onClose={closeTour} />
    </div>
  );
}
