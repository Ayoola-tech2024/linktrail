"use client";

import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { QrCodeCard } from "@/components/dashboard/QrCodeCard";
import {
  appendUtmParams,
  normalizeSlug,
  validateSlugInput,
  type AdminLinkRow,
} from "@/components/dashboard/types";

interface SmartLinksTabProps {
  links: AdminLinkRow[];
  appOrigin: string;
  onLinksChange: (updater: (prev: AdminLinkRow[]) => AdminLinkRow[]) => void;
  onRefresh: () => void;
  onCopy: (key: string, value: string) => void;
  copiedId: string | null;
  onNotify: (message: string, tone: "success" | "error") => void;
}

const PRESETS = [
  { label: "Store", slug: "shop-drop", source: "store" },
  { label: "Affiliate", slug: "partner-deal", source: "affiliate" },
  { label: "LinkedIn", slug: "li", source: "linkedin" },
  { label: "GitHub", slug: "gh", source: "github" },
  { label: "WhatsApp", slug: "wa", source: "whatsapp" },
  { label: "Email", slug: "email", source: "email" },
  { label: "CV", slug: "cv", source: "cv" },
];

export function SmartLinksTab({
  links,
  appOrigin,
  onLinksChange,
  onRefresh,
  onCopy,
  copiedId,
  onNotify,
}: SmartLinksTabProps) {
  const [slug, setSlug] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [sourceTag, setSourceTag] = useState("store");
  const [notifyOnClick, setNotifyOnClick] = useState(true);
  const [showUtmBuilder, setShowUtmBuilder] = useState(false);
  const [showLimits, setShowLimits] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [maxClicks, setMaxClicks] = useState("");
  const [utmSource, setUtmSource] = useState("");
  const [utmMedium, setUtmMedium] = useState("");
  const [utmCampaign, setUtmCampaign] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNowMs(Date.now());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const [linkQuery, setLinkQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSlug, setEditSlug] = useState("");
  const [editDestination, setEditDestination] = useState("");
  const [editSource, setEditSource] = useState("");
  const [editNotify, setEditNotify] = useState(true);
  const [editExpiresAt, setEditExpiresAt] = useState("");
  const [editMaxClicks, setEditMaxClicks] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<AdminLinkRow | null>(null);

  const normalizedSlug = normalizeSlug(slug);
  const slugValidationError = validateSlugInput(slug);
  const editSlugValidationError = validateSlugInput(editSlug);

  const previewDestination = destinationUrl.trim()
    ? appendUtmParams(destinationUrl, {
        source: utmSource,
        medium: utmMedium,
        campaign: utmCampaign,
      })
    : "";

  const filteredLinks = links.filter((link) => {
    const q = linkQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      link.slug.toLowerCase().includes(q) ||
      link.destination_url.toLowerCase().includes(q) ||
      link.source_tag.toLowerCase().includes(q)
    );
  });

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setSlug(preset.slug);
    setSourceTag(preset.source);
    if (showUtmBuilder && !utmSource) {
      setUtmSource(preset.source);
    }
    setFormError(null);
    setUpgradePrompt(false);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setUpgradePrompt(false);

    if (slugValidationError) {
      setFormError(slugValidationError);
      return;
    }

    const finalDestination = appendUtmParams(destinationUrl, {
      source: utmSource,
      medium: utmMedium,
      campaign: utmCampaign,
    });

    const parsedMaxClicks = maxClicks.trim() ? Number(maxClicks) : null;
    if (
      parsedMaxClicks !== null &&
      (!Number.isInteger(parsedMaxClicks) || parsedMaxClicks < 1)
    ) {
      setFormError("Max human clicks must be a whole number of at least 1.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: normalizedSlug,
          destination_url: finalDestination,
          source_tag: sourceTag.trim(),
          notify_on_click: notifyOnClick,
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          max_clicks: parsedMaxClicks,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        link?: AdminLinkRow;
        error?: string;
        upgrade_required?: boolean;
      };

      if (!res.ok || !data.link) {
        setFormError(data.error || "Could not create smart link.");
        setUpgradePrompt(Boolean(data.upgrade_required));
        setCreating(false);
        return;
      }

      onLinksChange((prev) => [data.link!, ...prev]);
      setSlug("");
      setDestinationUrl("");
      setUtmSource("");
      setUtmMedium("");
      setUtmCampaign("");
      setExpiresAt("");
      setMaxClicks("");
      setCreating(false);
      onNotify(`Created /r/${data.link.slug}`, "success");
      onRefresh();
    } catch {
      setFormError("Network error while creating link. Please try again.");
      setCreating(false);
    }
  };

  const handleToggleNotify = async (link: AdminLinkRow) => {
    const next = !link.notify_on_click;
    onLinksChange((prev) =>
      prev.map((item) =>
        item.id === link.id ? { ...item, notify_on_click: next } : item
      )
    );

    try {
      const res = await fetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notify_on_click: next }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        onLinksChange((prev) =>
          prev.map((item) =>
            item.id === link.id ? { ...item, notify_on_click: !next } : item
          )
        );
        onNotify(data.error || "Failed to update alert setting.", "error");
        return;
      }

      onNotify(
        `Alerts turned ${next ? "on" : "off"} for /r/${link.slug}`,
        "success"
      );
    } catch {
      onLinksChange((prev) =>
        prev.map((item) =>
          item.id === link.id ? { ...item, notify_on_click: !next } : item
        )
      );
      onNotify("Network error while updating alert setting.", "error");
    }
  };

  const startEdit = (link: AdminLinkRow) => {
    setEditingId(link.id);
    setEditSlug(link.slug);
    setEditDestination(link.destination_url);
    setEditSource(link.source_tag);
    setEditNotify(link.notify_on_click);
    setEditExpiresAt(
      link.expires_at
        ? new Date(link.expires_at).toISOString().slice(0, 16)
        : ""
    );
    setEditMaxClicks(
      typeof link.max_clicks === "number" ? String(link.max_clicks) : ""
    );
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError(null);
  };

  const handleSaveEdit = async (id: string) => {
    const trimmedDest = editDestination.trim();
    const nextSlug = normalizeSlug(editSlug);
    const nextSource = editSource.trim();

    if (!nextSlug) {
      setEditError("Slug cannot be empty.");
      return;
    }
    if (editSlugValidationError) {
      setEditError(editSlugValidationError);
      return;
    }
    if (!trimmedDest) {
      setEditError("Destination URL cannot be empty.");
      return;
    }
    if (!nextSource) {
      setEditError("Source tag cannot be empty.");
      return;
    }

    setEditError(null);
    setSavingEdit(true);

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: nextSlug,
          destination_url: trimmedDest,
          source_tag: nextSource,
          notify_on_click: editNotify,
          expires_at: editExpiresAt
            ? new Date(editExpiresAt).toISOString()
            : null,
          max_clicks: editMaxClicks.trim() ? Number(editMaxClicks) : null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        link?: AdminLinkRow;
        error?: string;
      };

      if (!res.ok) {
        setEditError(data.error || "Could not save changes.");
        setSavingEdit(false);
        return;
      }

      onLinksChange((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                slug: data.link?.slug ?? nextSlug,
                destination_url: data.link?.destination_url ?? trimmedDest,
                source_tag: data.link?.source_tag ?? nextSource,
                notify_on_click: data.link?.notify_on_click ?? editNotify,
                expires_at:
                  data.link?.expires_at ??
                  (editExpiresAt ? new Date(editExpiresAt).toISOString() : null),
                max_clicks:
                  data.link?.max_clicks ??
                  (editMaxClicks.trim() ? Number(editMaxClicks) : null),
              }
            : item
        )
      );
      setEditingId(null);
      setSavingEdit(false);
      onNotify(`Saved changes to /r/${nextSlug}`, "success");
    } catch {
      setEditError("Network error while saving changes.");
      setSavingEdit(false);
    }
  };

  const handleEditKeyDown = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void handleSaveEdit(id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const handleDelete = async (link: AdminLinkRow) => {
    setDeletingId(link.id);
    try {
      const res = await fetch(`/api/links/${link.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        onNotify(data.error || "Could not delete link.", "error");
        setDeletingId(null);
        setConfirmDeleteId(null);
        return;
      }

      onLinksChange((prev) => prev.filter((item) => item.id !== link.id));
      setDeletingId(null);
      setConfirmDeleteId(null);
      onNotify(`Deleted /r/${link.slug}`, "success");
      onRefresh();
    } catch {
      onNotify("Network error while deleting link.", "error");
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Create Form */}
      <div className="lg:col-span-5">
        <div
          data-tour="tour-create-link"
          className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Create Smart Link
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Turn any long URL into a clean short link with real-human attribution. Tap a preset:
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
                1. Short link slug
              </label>
              <div
                className={`mt-1.5 flex items-center rounded-lg border bg-white px-3 dark:bg-slate-950 ${
                  slugValidationError
                    ? "border-red-500 dark:border-red-500"
                    : "border-slate-900/15 focus-within:border-teal-600 dark:border-slate-700 dark:focus-within:border-teal-400"
                }`}
              >
                <span className="font-mono text-xs text-slate-400">/r/</span>
                <input
                  id="link-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="shop-drop"
                  aria-invalid={Boolean(slugValidationError)}
                  aria-describedby={
                    slugValidationError ? "slug-validation-error" : undefined
                  }
                  className="w-full bg-transparent py-2 pl-1 font-mono text-sm text-slate-900 outline-none dark:text-slate-100"
                />
              </div>
              {slugValidationError ? (
                <p
                  id="slug-validation-error"
                  role="alert"
                  className="mt-1 text-[11px] text-red-600 dark:text-red-400"
                >
                  {slugValidationError}
                </p>
              ) : (
                <p className="mt-1 truncate font-mono text-[11px] text-teal-700 dark:text-teal-400">
                  Preview: {appOrigin}/r/{normalizedSlug || "shop-drop"}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="link-destination"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                2. Destination URL
              </label>
              <input
                id="link-destination"
                type="url"
                required
                value={destinationUrl}
                onChange={(e) => setDestinationUrl(e.target.value)}
                placeholder="https://yourstore.com/product"
                className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
              />
            </div>

            <div>
              <label
                htmlFor="link-source"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                3. Source label
              </label>
              <input
                id="link-source"
                type="text"
                required
                value={sourceTag}
                onChange={(e) => setSourceTag(e.target.value)}
                placeholder="linkedin"
                className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
              />
            </div>

            {/* Optional UTM Builder */}
            <div className="rounded-lg border border-slate-900/8 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <button
                type="button"
                onClick={() => setShowUtmBuilder((prev) => !prev)}
                className="flex w-full items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <span>Optional UTM Builder</span>
                <span className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
                  {showUtmBuilder ? "Hide" : "Add UTMs"}
                </span>
              </button>

              {showUtmBuilder && (
                <div className="mt-3 space-y-2.5">
                  <div>
                    <label
                      htmlFor="utm-source"
                      className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                    >
                      utm_source
                    </label>
                    <input
                      id="utm-source"
                      type="text"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      placeholder="newsletter"
                      className="mt-1 w-full rounded-md border border-slate-900/12 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="utm-medium"
                        className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                      >
                        utm_medium
                      </label>
                      <input
                        id="utm-medium"
                        type="text"
                        value={utmMedium}
                        onChange={(e) => setUtmMedium(e.target.value)}
                        placeholder="email"
                        className="mt-1 w-full rounded-md border border-slate-900/12 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="utm-campaign"
                        className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                      >
                        utm_campaign
                      </label>
                      <input
                        id="utm-campaign"
                        type="text"
                        value={utmCampaign}
                        onChange={(e) => setUtmCampaign(e.target.value)}
                        placeholder="launch-q1"
                        className="mt-1 w-full rounded-md border border-slate-900/12 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                  {previewDestination && (utmSource || utmMedium || utmCampaign) && (
                    <p className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Destination: {previewDestination}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Optional Expiry & Click Cap */}
            <div className="rounded-lg border border-slate-900/8 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <button
                type="button"
                onClick={() => setShowLimits((prev) => !prev)}
                className="flex w-full items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <span>Optional Expiry &amp; Click Limit</span>
                <span className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
                  {showLimits ? "Hide" : "Set limits"}
                </span>
              </button>

              {showLimits && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="link-expires"
                      className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                    >
                      Expires at (optional)
                    </label>
                    <input
                      id="link-expires"
                      type="datetime-local"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-900/12 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="link-max-clicks"
                      className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                    >
                      Max human clicks
                    </label>
                    <input
                      id="link-max-clicks"
                      type="number"
                      min={1}
                      max={10000000}
                      value={maxClicks}
                      onChange={(e) => setMaxClicks(e.target.value)}
                      placeholder="e.g. 500"
                      className="mt-1 w-full rounded-md border border-slate-900/12 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              )}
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
                  Ping me on human clicks
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sends Telegram / Discord alerts for verified humans only.
                </span>
              </span>
            </label>

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                <p>{formError}</p>
                {upgradePrompt && (
                  <Link
                    href="/dashboard?tab=settings"
                    className="mt-2 inline-block font-semibold underline"
                  >
                    Upgrade in Alerts &amp; Settings &rarr;
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              id="create-link-submit"
              disabled={creating || Boolean(slugValidationError)}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {creating ? "Creating..." : "Create Smart Link"}
            </button>
          </form>
        </div>
      </div>

      {/* Links List */}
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
            <ul className="mt-4 divide-y divide-slate-900/8 dark:divide-slate-800">
              {filteredLinks.map((link) => {
                const fullUrl = `${appOrigin}/r/${link.slug}`;
                const isEditing = editingId === link.id;
                const isConfirmingDelete = confirmDeleteId === link.id;
                const hasUtm = link.destination_url.includes("utm_");

                return (
                  <li key={link.id} className="py-4 first:pt-2 last:pb-0">
                    {isEditing ? (
                      <div className="space-y-3 rounded-lg border border-teal-600/30 bg-[#FAFAF9] p-3.5 dark:border-teal-500/30 dark:bg-slate-950/70">
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Slug
                            </label>
                            <input
                              type="text"
                              value={editSlug}
                              onChange={(e) => setEditSlug(e.target.value)}
                              onKeyDown={(e) => handleEditKeyDown(e, link.id)}
                              aria-label="Edit link slug"
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Source Tag
                            </label>
                            <input
                              type="text"
                              value={editSource}
                              onChange={(e) => setEditSource(e.target.value)}
                              onKeyDown={(e) => handleEditKeyDown(e, link.id)}
                              aria-label="Edit link source tag"
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Destination URL
                          </label>
                          <input
                            type="url"
                            value={editDestination}
                            onChange={(e) => setEditDestination(e.target.value)}
                            onKeyDown={(e) => handleEditKeyDown(e, link.id)}
                            aria-label="Edit destination URL"
                            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Expires at (optional)
                            </label>
                            <input
                              type="datetime-local"
                              value={editExpiresAt}
                              onChange={(e) => setEditExpiresAt(e.target.value)}
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Max human clicks
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={editMaxClicks}
                              onChange={(e) => setEditMaxClicks(e.target.value)}
                              placeholder="Unlimited"
                              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={editNotify}
                            onChange={(e) => setEditNotify(e.target.checked)}
                            aria-label="Notify on human click"
                            className="h-3.5 w-3.5 rounded accent-teal-600"
                          />
                          Notify on human clicks
                        </label>

                        {(editError || editSlugValidationError) && (
                          <p
                            role="alert"
                            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                          >
                            {editError || editSlugValidationError}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => void handleSaveEdit(link.id)}
                            className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                          >
                            {savingEdit ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="rounded-md px-2.5 py-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          >
                            Cancel
                          </button>
                          <span className="ml-auto text-[10px] text-slate-400">
                            Enter to save · Esc to cancel
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-400">
                              /r/{link.slug}
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {link.source_tag}
                            </span>
                            {hasUtm && (
                              <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
                                UTM
                              </span>
                            )}
                            {link.expires_at && (
                              <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                                {nowMs !== null &&
                                new Date(link.expires_at).getTime() <= nowMs
                                  ? "Expired"
                                  : `Exp ${new Date(link.expires_at).toLocaleDateString()}`}
                              </span>
                            )}
                            {typeof link.max_clicks === "number" && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                Cap {link.click_count}/{link.max_clicks}
                              </span>
                            )}
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              {link.click_count} human click
                              {link.click_count === 1 ? "" : "s"}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                            → {link.destination_url}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onCopy(link.id, fullUrl)}
                            className="rounded-md border border-slate-900/10 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            {copiedId === link.id ? "Copied!" : "Copy"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShareLink(link)}
                            className="rounded-md border border-teal-600/30 bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100/70 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
                          >
                            QR / Share
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleNotify(link)}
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
                            onClick={() => startEdit(link)}
                            className="rounded-md px-2 py-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                          >
                            Edit
                          </button>

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 dark:border-red-900/60 dark:bg-red-950/50">
                              <span className="text-[11px] font-medium text-red-700 dark:text-red-300">
                                Delete?
                              </span>
                              <button
                                type="button"
                                disabled={deletingId === link.id}
                                onClick={() => void handleDelete(link)}
                                className="rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                {deletingId === link.id ? "..." : "Yes"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1 py-0.5 text-[11px] text-slate-600 hover:text-slate-900 dark:text-slate-300"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(link.id);
                                setEditingId(null);
                              }}
                              className="rounded-md px-2 py-1 text-xs text-red-600 hover:text-red-700 dark:text-red-400"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Share / Copy Modal (zero external image requests) */}
      {shareLink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
          onClick={() => setShareLink(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-900/10 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="share-modal-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-100"
                >
                  Share /r/{shareLink.slug}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Source tag: {shareLink.source_tag} · {shareLink.click_count}{" "}
                  human clicks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareLink(null)}
                aria-label="Close share dialog"
                className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <QrCodeCard
                url={`${appOrigin}/r/${shareLink.slug}`}
                slug={shareLink.slug}
              />

              <div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Short Link
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-teal-800 dark:bg-slate-950 dark:text-teal-300">
                    {`${appOrigin}/r/${shareLink.slug}`}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `share-short-${shareLink.id}`,
                        `${appOrigin}/r/${shareLink.slug}`
                      )
                    }
                    className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950"
                  >
                    {copiedId === `share-short-${shareLink.id}`
                      ? "Copied!"
                      : "Copy"}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Destination URL
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    {shareLink.destination_url}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `share-dest-${shareLink.id}`,
                        shareLink.destination_url
                      )
                    }
                    className="rounded-lg border border-slate-900/12 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedId === `share-dest-${shareLink.id}`
                      ? "Copied!"
                      : "Copy"}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Markdown Snippet
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-[11px] text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    {`[${shareLink.source_tag}](${appOrigin}/r/${shareLink.slug})`}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `share-md-${shareLink.id}`,
                        `[${shareLink.source_tag}](${appOrigin}/r/${shareLink.slug})`
                      )
                    }
                    className="rounded-lg border border-slate-900/12 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedId === `share-md-${shareLink.id}`
                      ? "Copied!"
                      : "Copy"}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  HTML Anchor Snippet
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-[11px] text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    {`<a href="${appOrigin}/r/${shareLink.slug}">${shareLink.source_tag}</a>`}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `share-html-${shareLink.id}`,
                        `<a href="${appOrigin}/r/${shareLink.slug}">${shareLink.source_tag}</a>`
                      )
                    }
                    className="rounded-lg border border-slate-900/12 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedId === `share-html-${shareLink.id}`
                      ? "Copied!"
                      : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
