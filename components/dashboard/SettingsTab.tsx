"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { WorkspaceSettingsDto } from "@/components/dashboard/types";

interface UptimeMonitorRow {
  id: string;
  name: string;
  url: string;
  last_status: number | null;
  last_latency_ms: number | null;
  is_up: boolean | null;
  last_checked_at: string | null;
}

interface SettingsTabProps {
  activeLinksCount: number;
  humanEventsCount: number;
  onPlanLoaded?: (plan: "free" | "creator" | "pro" | "agency") => void;
  onNotify: (message: string, tone: "success" | "error") => void;
}

const ALERT_MODES: {
  id: WorkspaceSettingsDto["alertMode"];
  label: string;
  description: string;
}[] = [
  {
    id: "verified",
    label: "Verified Human + Conversions",
    description:
      "Recommended. Only alerts after real scroll/pointer/key activity or 3s+ visible dwell, or genuine conversions.",
  },
  {
    id: "conversions",
    label: "Conversions Only",
    description:
      "Quietest mode. Only alerts on explicit actions (e.g. contact clicks, downloads, or checkout triggers).",
  },
  {
    id: "all",
    label: "All Human Events",
    description:
      "Higher volume. Sends alerts for human pageviews and smart link clicks right away (bots still muted).",
  },
  {
    id: "off",
    label: "Off",
    description: "Mute all Telegram and Discord alerts while continuing to log data.",
  },
];

const COMMON_TIMEZONES = [
  "UTC",
  "Africa/Lagos",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Tokyo",
];

const FREE_LINKS_LIMIT = 10;
const FREE_EVENTS_LIMIT = 5000;

export function SettingsTab({
  activeLinksCount,
  humanEventsCount,
  onPlanLoaded,
  onNotify,
}: SettingsTabProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testFeedback, setTestFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [telegramChatId, setTelegramChatId] = useState("");
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState("");
  const [alertMode, setAlertMode] =
    useState<WorkspaceSettingsDto["alertMode"]>("verified");
  const [minHumanScore, setMinHumanScore] = useState(30);
  const [ignoreDatacenterAlerts, setIgnoreDatacenterAlerts] = useState(true);
  const [quietHoursStart, setQuietHoursStart] = useState<string>("");
  const [quietHoursEnd, setQuietHoursEnd] = useState<string>("");
  const [timezone, setTimezone] = useState("UTC");
  const [digestEnabled, setDigestEnabled] = useState(false);
  const [plan, setPlan] = useState<"free" | "creator" | "pro" | "agency">("free");
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [monitors, setMonitors] = useState<UptimeMonitorRow[]>([]);
  const [monitorName, setMonitorName] = useState("");
  const [monitorUrl, setMonitorUrl] = useState("");
  const [monitorBusy, setMonitorBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/settings");
        const data = (await res.json().catch(() => ({}))) as {
          settings?: WorkspaceSettingsDto;
          notice?: string;
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !data.settings) {
          setError(data.error || "Could not load workspace settings.");
        } else {
          const s = data.settings;
          setTelegramChatId(s.telegramChatId ?? "");
          setDiscordWebhookUrl(s.discordWebhookUrl ?? "");
          setAlertMode(s.alertMode);
          setMinHumanScore(s.minHumanScore);
          setIgnoreDatacenterAlerts(s.ignoreDatacenterAlerts);
          setQuietHoursStart(
            s.quietHoursStart !== null && s.quietHoursStart !== undefined
              ? String(s.quietHoursStart)
              : ""
          );
          setQuietHoursEnd(
            s.quietHoursEnd !== null && s.quietHoursEnd !== undefined
              ? String(s.quietHoursEnd)
              : ""
          );
          setTimezone(s.timezone || "UTC");
          setDigestEnabled(s.digestEnabled);
          setPlan(s.plan || "free");
          onPlanLoaded?.(s.plan || "free");
          if (data.notice) setNotice(data.notice);
        }
      } catch {
        if (!active) return;
        setError("Network error while loading workspace settings.");
      } finally {
        if (active) setLoading(false);
      }
      try {
        const upRes = await fetch("/api/uptime");
        const upData = (await upRes.json().catch(() => ({}))) as {
          monitors?: UptimeMonitorRow[];
        };
        if (active && upRes.ok && Array.isArray(upData.monitors)) {
          setMonitors(upData.monitors);
        }
      } catch {
        // Ignore uptime load error if unmigrated
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [onPlanLoaded]);

  const handleCheckout = async (targetPlan: "creator" | "pro" | "agency") => {
    setCheckoutLoading(targetPlan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: targetPlan, currency }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authorization_url?: string;
        error?: string;
      };
      if (!res.ok || !data.authorization_url) {
        onNotify(
          data.error || "Paystack checkout is not configured yet.",
          "error"
        );
      } else {
        window.location.assign(data.authorization_url);
      }
    } catch {
      onNotify("Network error starting checkout.", "error");
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleAddMonitor = async (e: FormEvent) => {
    e.preventDefault();
    if (!monitorName.trim() || !monitorUrl.trim()) return;
    setMonitorBusy(true);
    try {
      const res = await fetch("/api/uptime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: monitorName.trim(),
          url: monitorUrl.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        monitor?: UptimeMonitorRow;
        error?: string;
      };
      if (!res.ok || !data.monitor) {
        onNotify(data.error || "Could not add uptime monitor.", "error");
      } else {
        setMonitors((prev) => [data.monitor!, ...prev]);
        setMonitorName("");
        setMonitorUrl("");
        onNotify("Uptime monitor added and checked!", "success");
      }
    } catch {
      onNotify("Network error adding monitor.", "error");
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleCheckMonitor = async (id: string) => {
    setMonitorBusy(true);
    try {
      const res = await fetch("/api/uptime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ check_id: id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        monitor?: UptimeMonitorRow;
      };
      if (res.ok && data.monitor) {
        setMonitors((prev) =>
          prev.map((m) => (m.id === id ? data.monitor! : m))
        );
        onNotify("Monitor pinged.", "success");
      }
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleDeleteMonitor = async (id: string) => {
    setMonitorBusy(true);
    try {
      const res = await fetch(`/api/uptime?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMonitors((prev) => prev.filter((m) => m.id !== id));
        onNotify("Monitor removed.", "success");
      }
    } finally {
      setMonitorBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setTestFeedback(null);

    const parsedStart =
      quietHoursStart.trim() === "" ? null : Number(quietHoursStart);
    const parsedEnd = quietHoursEnd.trim() === "" ? null : Number(quietHoursEnd);

    if (
      parsedStart !== null &&
      (!Number.isInteger(parsedStart) || parsedStart < 0 || parsedStart > 23)
    ) {
      setError("Quiet hours start must be an hour between 0 and 23.");
      return;
    }
    if (
      parsedEnd !== null &&
      (!Number.isInteger(parsedEnd) || parsedEnd < 0 || parsedEnd > 23)
    ) {
      setError("Quiet hours end must be an hour between 0 and 23.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegram_chat_id: telegramChatId.trim() || null,
          discord_webhook_url: discordWebhookUrl.trim() || null,
          alert_mode: alertMode,
          min_human_score: minHumanScore,
          ignore_datacenter_alerts: ignoreDatacenterAlerts,
          quiet_hours_start: parsedStart,
          quiet_hours_end: parsedEnd,
          timezone: timezone.trim() || "UTC",
          digest_enabled: digestEnabled,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        settings?: WorkspaceSettingsDto;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Failed to save settings.");
        onNotify(data.error || "Failed to save settings.", "error");
        setSaving(false);
        return;
      }

      onNotify("Alert settings saved.", "success");
      setSaving(false);
    } catch {
      setError("Network error while saving settings.");
      setSaving(false);
    }
  };

  const handleTestAlert = async () => {
    setTestFeedback(null);
    setTesting(true);
    try {
      const res = await fetch("/api/settings", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        const msg = data.error || "Could not send test alert.";
        setTestFeedback({ ok: false, message: msg });
        onNotify(msg, "error");
      } else {
        setTestFeedback({
          ok: true,
          message: "Test alert sent! Check your Telegram or Discord channel.",
        });
        onNotify("Test alert sent!", "success");
      }
    } catch {
      setTestFeedback({
        ok: false,
        message: "Network error while sending test alert.",
      });
    } finally {
      setTesting(false);
    }
  };

  const linksPct = Math.min(100, Math.round((activeLinksCount / FREE_LINKS_LIMIT) * 100));
  const eventsPct = Math.min(100, Math.round((humanEventsCount / FREE_EVENTS_LIMIT) * 100));

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-xl border border-slate-900/8 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/60" />
        <div className="h-60 animate-pulse rounded-xl border border-slate-900/8 bg-white lg:col-span-4 dark:border-slate-800 dark:bg-slate-900/60" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Notification & Alert Rules Form */}
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Alerts &amp; Notification Routing
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Route verified human visitor alerts strictly to your own Telegram chat or Discord channel.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              disabled={testing}
              onClick={() => void handleTestAlert()}
              className="inline-flex h-8 items-center rounded-lg border border-teal-600/30 bg-teal-50 px-3 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 disabled:opacity-60 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
            >
              {testing ? "Sending..." : "Send Test Alert"}
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Tests your saved settings.
            </span>
          </div>
        </div>

        {notice && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            {notice}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {testFeedback && (
          <p
            role={testFeedback.ok ? "status" : "alert"}
            className={`rounded-lg border px-3 py-2 text-xs ${
              testFeedback.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            }`}
          >
            {testFeedback.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-telegram"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Telegram Chat ID
            </label>
            <input
              id="settings-telegram"
              type="text"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder="e.g. 123456789"
              className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Start a chat with <span className="font-mono">@linkTrail_bot</span> to receive alerts here.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-discord"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Discord Webhook URL
            </label>
            <input
              id="settings-discord"
              type="url"
              value={discordWebhookUrl}
              onChange={(e) => setDiscordWebhookUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Must start with{" "}
              <span className="font-mono">https://discord.com/api/webhooks/</span>
            </p>
          </div>
        </div>

        {/* Alert Mode Selector */}
        <fieldset>
          <legend className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Alert Mode
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ALERT_MODES.map((mode) => {
              const checked = alertMode === mode.id;
              return (
                <label
                  key={mode.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors ${
                    checked
                      ? "border-teal-600/40 bg-teal-50/60 dark:border-teal-500/40 dark:bg-teal-950/35"
                      : "border-slate-900/10 bg-[#FAFAF9] hover:border-slate-900/20 dark:border-slate-800 dark:bg-slate-950/60"
                  }`}
                >
                  <input
                    type="radio"
                    name="alert_mode"
                    value={mode.id}
                    checked={checked}
                    onChange={() => setAlertMode(mode.id)}
                    className="mt-0.5 accent-teal-600"
                  />
                  <span>
                    <span className="block font-medium text-slate-900 dark:text-slate-100">
                      {mode.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
                      {mode.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Human Score Slider & Datacenter Toggle */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-900/8 bg-[#FAFAF9] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="settings-min-score"
                className="font-semibold text-slate-800 dark:text-slate-200"
              >
                Min Human Score
              </label>
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {minHumanScore} / 100
              </span>
            </div>
            <input
              id="settings-min-score"
              type="range"
              min={0}
              max={100}
              step={5}
              value={minHumanScore}
              onChange={(e) => setMinHumanScore(Number(e.target.value))}
              className="mt-3 w-full accent-teal-600"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Suppress alerts for sessions scoring below this confidence threshold.
            </p>
          </div>

          <div className="flex flex-col justify-center space-y-3 rounded-lg border border-slate-900/8 bg-[#FAFAF9] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <label className="flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={ignoreDatacenterAlerts}
                onChange={(e) => setIgnoreDatacenterAlerts(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-teal-600"
              />
              <span>
                <span className="block font-medium text-slate-900 dark:text-slate-100">
                  Ignore Datacenter ASN Alerts
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mute alerts from Meta, AWS, GCP, Azure, and Hetzner ASNs.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={digestEnabled}
                onChange={(e) => setDigestEnabled(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-teal-600"
              />
              <span>
                <span className="block font-medium text-slate-900 dark:text-slate-100">
                  Daily Digest Summary
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Opt in to a daily recap of human visits and AI crawlers.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Quiet Hours */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="settings-qh-start"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Quiet Hours Start (0–23)
            </label>
            <input
              id="settings-qh-start"
              type="number"
              min={0}
              max={23}
              value={quietHoursStart}
              onChange={(e) => setQuietHoursStart(e.target.value)}
              placeholder="23"
              className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="settings-qh-end"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Quiet Hours End (0–23)
            </label>
            <input
              id="settings-qh-end"
              type="number"
              min={0}
              max={23}
              value={quietHoursEnd}
              onChange={(e) => setQuietHoursEnd(e.target.value)}
              placeholder="7"
              className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="settings-timezone"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Timezone
            </label>
            <select
              id="settings-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-[#FAFAF9] px-3 py-2 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {COMMON_TIMEZONES.includes(timezone) ? null : (
                <option value={timezone}>{timezone}</option>
              )}
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-900/8 pt-4 dark:border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      {/* Workspace Plan & Uptime Sidebar */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Workspace Plan
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                plan !== "free"
                  ? "bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              {plan === "agency"
                ? "Agency"
                : plan === "pro"
                  ? "Growth Pro"
                  : plan === "creator"
                    ? "Creator"
                    : "Starter"}
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {plan === "free"
              ? "Starter includes 10 Smart Links, 5,000 events/mo, human-signal bot filtering, and silent AI crawler tracking."
              : `Your workspace is active on TrueTraffic ${plan.toUpperCase()} with expanded retention, uptime monitors, and exports.`}
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  Smart Links used
                </span>
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {activeLinksCount}
                  {plan === "free" ? ` / ${FREE_LINKS_LIMIT}` : ""}
                </span>
              </div>
              {plan === "free" && (
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    style={{ width: `${linksPct}%` }}
                    className={`h-full rounded-full ${
                      linksPct >= 90 ? "bg-amber-500" : "bg-teal-600 dark:bg-teal-400"
                    }`}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  Human Events
                </span>
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {humanEventsCount.toLocaleString()}
                  {plan === "free" ? ` / ${FREE_EVENTS_LIMIT.toLocaleString()}` : ""}
                </span>
              </div>
              {plan === "free" && (
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    style={{ width: `${eventsPct}%` }}
                    className={`h-full rounded-full ${
                      eventsPct >= 90 ? "bg-amber-500" : "bg-teal-600 dark:bg-teal-400"
                    }`}
                  />
                </div>
              )}
            </div>
          </div>

          {plan === "free" && (
            <div className="mt-5 rounded-lg border border-teal-600/25 bg-teal-50/70 p-3.5 dark:border-teal-500/30 dark:bg-teal-950/35">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-teal-900 dark:text-teal-200">
                  Upgrade Workspace
                </p>
                <div className="inline-flex rounded-md border border-teal-600/25 bg-white p-0.5 text-[10px] font-semibold dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setCurrency("NGN")}
                    className={`rounded px-1.5 py-0.5 ${
                      currency === "NGN"
                        ? "bg-teal-600 text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    NGN
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`rounded px-1.5 py-0.5 ${
                      currency === "USD"
                        ? "bg-teal-600 text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    USD
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {[
                  { id: "creator" as const, label: "Creator", ngn: "₦5,000", usd: "$5" },
                  { id: "pro" as const, label: "Growth Pro", ngn: "₦12,000", usd: "$12" },
                  { id: "agency" as const, label: "Scale / Agency", ngn: "₦29,000", usd: "$29" },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={checkoutLoading !== null}
                    onClick={() => void handleCheckout(tier.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-teal-600/25 bg-white px-3 py-2 text-left text-xs font-medium text-slate-900 transition hover:border-teal-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-400"
                  >
                    <span>
                      {checkoutLoading === tier.id ? "Starting..." : tier.label}
                    </span>
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {currency === "NGN" ? `${tier.ngn}/mo` : `${tier.usd}/mo`}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                Instant Paystack checkout (cards, bank transfer, USSD).
              </p>
            </div>
          )}
        </div>

        {/* Uptime & Latency Monitors */}
        <div className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Uptime Monitors
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {monitors.length} active
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Check HTTP status and response time for your store or API.
          </p>

          <form onSubmit={handleAddMonitor} className="mt-3 space-y-2">
            <input
              type="text"
              value={monitorName}
              onChange={(e) => setMonitorName(e.target.value)}
              placeholder="Site name (e.g. Storefront)"
              className="w-full rounded-lg border border-slate-900/12 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex gap-2">
              <input
                type="url"
                value={monitorUrl}
                onChange={(e) => setMonitorUrl(e.target.value)}
                placeholder="https://yoursite.com"
                className="min-w-0 flex-1 rounded-lg border border-slate-900/12 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={monitorBusy}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950"
              >
                Add
              </button>
            </div>
          </form>

          {monitors.length > 0 && (
            <ul className="mt-4 space-y-2">
              {monitors.map((m) => (
                <li
                  key={m.id}
                  className="rounded-lg border border-slate-900/8 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                      {m.name}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        m.is_up
                          ? "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                          : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                      }`}
                    >
                      {m.is_up ? `UP ${m.last_latency_ms ?? 0}ms` : "DOWN"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                    {m.url}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      disabled={monitorBusy}
                      onClick={() => void handleCheckMonitor(m.id)}
                      className="text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Ping now
                    </button>
                    <button
                      type="button"
                      disabled={monitorBusy}
                      onClick={() => void handleDeleteMonitor(m.id)}
                      className="text-[11px] font-medium text-slate-500 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
