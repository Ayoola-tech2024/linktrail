"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AiCrawlersTab } from "@/components/dashboard/AiCrawlersTab";
import { OverviewTab } from "@/components/dashboard/OverviewTab";
import { SettingsTab } from "@/components/dashboard/SettingsTab";
import { SetupEmbedTab } from "@/components/dashboard/SetupEmbedTab";
import { SmartLinksTab } from "@/components/dashboard/SmartLinksTab";
import {
  type AdminLinkRow,
  type AdminStats,
  type DashboardTab,
  type RangeKey,
  type TrafficChartPoint,
} from "@/components/dashboard/types";
import { VisitorsFeedTab } from "@/components/dashboard/VisitorsFeedTab";
import { DashboardTour } from "@/components/DashboardTour";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { SessionNarrative } from "@/lib/timeline";

export type { AdminLinkRow, AdminStats };

interface AdminDashboardProps {
  initialLinks: AdminLinkRow[];
  stats: AdminStats;
  sessions: SessionNarrative[];
  appOrigin: string;
  workspaceLabel?: string;
  embedKey?: string | null;
  plan?: "free" | "creator" | "pro" | "agency";
  initialRange?: RangeKey;
  chartData?: TrafficChartPoint[];
  dbError?: string;
}

const TABS: { id: DashboardTab; label: string; shortLabel: string }[] = [
  { id: "overview", label: "Overview", shortLabel: "Overview" },
  { id: "links", label: "Smart Links", shortLabel: "Links" },
  { id: "visitors", label: "Visitors & Feed", shortLabel: "Visitors" },
  { id: "crawlers", label: "AI Crawlers / AEO", shortLabel: "AI Crawlers" },
  { id: "setup", label: "Setup & API", shortLabel: "Setup" },
  { id: "settings", label: "Alerts & Settings", shortLabel: "Settings" },
];

export function AdminDashboard({
  initialLinks,
  stats,
  sessions,
  appOrigin,
  workspaceLabel = "Admin",
  embedKey = null,
  plan: initialPlan = "free",
  initialRange = "7d",
  chartData = [],
  dbError,
}: AdminDashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [range, setRange] = useState<RangeKey>(initialRange);
  const [prevInitialRange, setPrevInitialRange] = useState<RangeKey>(initialRange);
  const [links, setLinks] = useState<AdminLinkRow[]>(initialLinks);
  const [prevInitialLinks, setPrevInitialLinks] = useState<AdminLinkRow[]>(initialLinks);
  const [plan, setPlan] = useState<"free" | "creator" | "pro" | "agency">(initialPlan);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [liveRefresh, setLiveRefresh] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const tourStorageKey = `linktrail-tour-done-${embedKey || "admin"}`;

  // Sync incoming server data when router.refresh() or URL range changes
  if (initialLinks !== prevInitialLinks) {
    setPrevInitialLinks(initialLinks);
    setLinks(initialLinks);
  }
  if (initialRange !== prevInitialRange) {
    setPrevInitialRange(initialRange);
    setRange(initialRange);
  }

  const notify = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Live auto-refresh polling
  useEffect(() => {
    if (!liveRefresh) return;
    const id = window.setInterval(() => {
      router.refresh();
    }, 15_000);
    return () => window.clearInterval(id);
  }, [liveRefresh, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (!localStorage.getItem(tourStorageKey)) {
          setTourOpen(true);
        }
      } catch {}
    }, 600);
    return () => window.clearTimeout(timer);
  }, [tourStorageKey]);

  const closeTour = useCallback(() => {
    setTourOpen(false);
    try {
      localStorage.setItem(tourStorageKey, "1");
    } catch {}
  }, [tourStorageKey]);

  const handleRangeChange = useCallback(
    (nextRange: RangeKey) => {
      setRange(nextRange);
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      params.set("range", nextRange);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const copyText = useCallback(
    async (key: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedId(key);
        notify("Copied to clipboard.", "success");
        window.setTimeout(
          () => setCopiedId((prev) => (prev === key ? null : prev)),
          1800
        );
      } catch {
        notify("Could not copy automatically. Please copy manually.", "error");
      }
    },
    [notify]
  );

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
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-[#FAFAF9]/92 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090D16]/92">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link href="/" aria-label="TrueTraffic home" className="shrink-0">
              <TrueTrafficLogo size={28} />
            </Link>
            <span
              title={workspaceLabel}
              className="max-w-[110px] truncate rounded bg-slate-900/6 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 sm:max-w-[200px] dark:bg-slate-800 dark:text-slate-300"
            >
              {workspaceLabel}
            </span>
            <span
              className={`hidden shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase sm:inline-flex ${
                plan === "pro"
                  ? "bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950"
                  : "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {plan === "pro" ? "Pro" : "Free"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              id="admin-live-btn"
              onClick={() => setLiveRefresh((prev) => !prev)}
              aria-pressed={liveRefresh}
              title={
                liveRefresh
                  ? "Auto-refreshing every 15 seconds"
                  : "Enable live auto-refresh"
              }
              className={`hidden h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors md:inline-flex ${
                liveRefresh
                  ? "border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "border-slate-900/12 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  liveRefresh
                    ? "animate-pulse bg-emerald-500"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              />
              Live
            </button>

            <button
              type="button"
              id="admin-tour-btn"
              onClick={() => {
                setActiveTab("overview");
                setTourOpen(true);
              }}
              className="hidden h-9 items-center rounded-lg border border-teal-600/30 bg-teal-50 px-3 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 sm:inline-flex dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
            >
              Tour
            </button>

            <ThemeToggle />

            {/* Mobile-visible Refresh Button */}
            <button
              type="button"
              id="admin-refresh-btn"
              onClick={() => {
                router.refresh();
                notify("Refreshing dashboard...", "success");
              }}
              aria-label="Refresh dashboard"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="sm:mr-1.5"
              >
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              id="admin-logout-btn"
              onClick={() => void handleLogout()}
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 sm:px-3 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Clean Scrollable Horizontal Tab Bar */}
        <div
          data-tour="tour-tabs"
          className="border-t border-slate-900/6 dark:border-slate-800/70"
        >
          <div className="mx-auto flex max-w-6xl items-center overflow-x-auto px-4 sm:px-6 lg:px-8">
            <nav
              role="tablist"
              aria-label="Dashboard sections"
              className="flex min-w-max items-center gap-1 py-1.5"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const badgeCount =
                  tab.id === "crawlers" && (stats.aiCrawlersDetected ?? 0) > 0
                    ? stats.aiCrawlersDetected
                    : tab.id === "links" && links.length > 0
                      ? links.length
                      : null;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                        : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    }`}
                  >
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    {badgeCount !== null && (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                            : tab.id === "crawlers"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"
                              : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {dbError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
          >
            <p className="font-semibold">Unable to load live workspace data</p>
            <p className="mt-0.5">{dbError}</p>
          </div>
        )}

        {activeTab === "overview" && (
          <OverviewTab
            stats={stats}
            activeLinksCount={links.length}
            range={range}
            onRangeChange={handleRangeChange}
            chartData={chartData}
            onOpenCrawlers={() => setActiveTab("crawlers")}
          />
        )}

        {activeTab === "links" && (
          <SmartLinksTab
            links={links}
            appOrigin={appOrigin}
            onLinksChange={(updater) => setLinks(updater)}
            onRefresh={() => router.refresh()}
            onCopy={(key, val) => void copyText(key, val)}
            copiedId={copiedId}
            onNotify={notify}
          />
        )}

        {activeTab === "visitors" && (
          <VisitorsFeedTab sessions={sessions} range={range} />
        )}

        {activeTab === "crawlers" && (
          <AiCrawlersTab range={range} onRangeChange={handleRangeChange} />
        )}

        {activeTab === "setup" && (
          <SetupEmbedTab
            appOrigin={appOrigin}
            embedKey={embedKey}
            copiedId={copiedId}
            onCopy={(key, val) => void copyText(key, val)}
          />
        )}

        {activeTab === "settings" && (
          <SettingsTab
            activeLinksCount={links.length}
            humanEventsCount={stats.humanEvents}
            onPlanLoaded={setPlan}
            onNotify={notify}
          />
        )}
      </main>

      {/* Toast Feedback */}
      {toast && (
        <div
          role={toast.tone === "error" ? "alert" : "status"}
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg transition-all ${
            toast.tone === "error"
              ? "border-red-300 bg-red-600 text-white dark:border-red-800 dark:bg-red-900"
              : "border-slate-900/10 bg-slate-900 text-white dark:border-teal-500/40 dark:bg-slate-950 dark:text-teal-200"
          }`}
        >
          {toast.message}
        </div>
      )}

      <DashboardTour
        open={tourOpen}
        onClose={closeTour}
        onNavigateTab={setActiveTab}
      />
    </div>
  );
}
