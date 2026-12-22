"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatRelativeTime } from "@/components/dashboard/types";

interface ApiKeyRow {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
}

interface McpPanelProps {
  appOrigin: string;
  defaultExpanded?: boolean;
}

type ToolTab = "cursor" | "claude" | "windsurf" | "curl";

const TOOL_TABS: { id: ToolTab; label: string }[] = [
  { id: "cursor", label: "Cursor" },
  { id: "claude", label: "Claude Desktop" },
  { id: "windsurf", label: "Windsurf" },
  { id: "curl", label: "cURL" },
];

export function McpPanel({ appOrigin, defaultExpanded = false }: McpPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toolTab, setToolTab] = useState<ToolTab>("cursor");
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const mcpUrl = `${appOrigin}/api/mcp`;
  const keyPlaceholder = newRawKey || "<YOUR_TRUETRAFFIC_API_KEY>";

  const snippets: Record<ToolTab, { hint: string; code: string }> = {
    cursor: {
      hint: "Add to ~/.cursor/mcp.json (or .cursor/mcp.json in your project).",
      code: JSON.stringify(
        {
          mcpServers: {
            linktrail: {
              url: mcpUrl,
              headers: { Authorization: `Bearer ${keyPlaceholder}` },
            },
          },
        },
        null,
        2
      ),
    },
    claude: {
      hint: "Add to Claude Desktop's MCP config (claude_desktop_config.json) using an HTTP/SSE bridge or remote connector.",
      code: JSON.stringify(
        {
          mcpServers: {
            linktrail: {
              url: mcpUrl,
              headers: { Authorization: `Bearer ${keyPlaceholder}` },
            },
          },
        },
        null,
        2
      ),
    },
    windsurf: {
      hint: "Add to ~/.codeium/windsurf/mcp_config.json.",
      code: JSON.stringify(
        {
          mcpServers: {
            linktrail: {
              serverUrl: mcpUrl,
              headers: { Authorization: `Bearer ${keyPlaceholder}` },
            },
          },
        },
        null,
        2
      ),
    },
    curl: {
      hint: "Test your MCP endpoint directly from the terminal.",
      code: `curl -X POST "${mcpUrl}" \\
  -H "Authorization: Bearer ${keyPlaceholder}" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
    },
  };

  const activeSnippet = snippets[toolTab];

  useEffect(() => {
    if (!expanded || loaded) return;
    fetch("/api/keys")
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          keys?: ApiKeyRow[];
          notice?: string;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Could not load API keys.");
        } else {
          setKeys(data.keys ?? []);
          if (data.notice) setNotice(data.notice);
        }
        setLoaded(true);
      })
      .catch(() => {
        setError("Network error while loading API keys.");
        setLoaded(true);
      });
  }, [expanded, loaded]);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(id);
      window.setTimeout(
        () => setCopiedKey((prev) => (prev === id ? null : prev)),
        1800
      );
    } catch {
      setError("Could not copy to clipboard. Please copy the text manually.");
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        key?: ApiKeyRow;
        rawKey?: string;
        error?: string;
      };
      if (!res.ok || !data.key || !data.rawKey) {
        setError(data.error || "Could not create API key.");
        setCreating(false);
        return;
      }

      setKeys((prev) => [data.key!, ...prev]);
      setNewRawKey(data.rawKey);
      setName("");
      setCreating(false);
    } catch {
      setError("Network error while creating API key.");
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setError(null);
    setRevokingId(id);
    try {
      const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Could not revoke API key.");
        setRevokingId(null);
        setConfirmRevokeId(null);
        return;
      }
      setKeys((prev) => prev.filter((k) => k.id !== id));
      setRevokingId(null);
      setConfirmRevokeId(null);
    } catch {
      setError("Network error while revoking API key.");
      setRevokingId(null);
      setConfirmRevokeId(null);
    }
  };

  return (
    <section className="rounded-xl border border-slate-900/10 bg-white px-5 py-4 sm:px-6 sm:py-5 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Connect AI Agents (MCP Server)
            </h2>
            <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
              MCP
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Let Cursor, Claude, or Windsurf manage Smart Links, read timelines, and inspect AI crawler stats.
          </p>
        </div>

        <button
          type="button"
          id="toggle-mcp-panel-btn"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex h-8 items-center rounded-lg border border-slate-900/12 bg-slate-50 px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {expanded ? "Hide MCP Setup" : "Manage API Keys"}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-slate-900/8 pt-4 dark:border-slate-800">
          {notice && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              {notice}
            </p>
          )}

          <form onSubmit={handleCreate} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Key name (e.g. Cursor, Claude Desktop)"
              aria-label="API key name"
              required
              disabled={Boolean(notice)}
              className="h-9 min-w-[200px] flex-1 rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3 text-xs text-slate-900 outline-none focus:border-teal-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              id="create-api-key-btn"
              disabled={creating || Boolean(notice)}
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {creating ? "Generating..." : "Generate API Key"}
            </button>
          </form>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </p>
          )}

          {newRawKey && (
            <div className="rounded-lg border border-teal-600/30 bg-teal-50/70 p-3 dark:border-teal-500/30 dark:bg-teal-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-teal-900 dark:text-teal-200">
                  Copy your new key now. It won&apos;t be shown again.
                </p>
                <button
                  type="button"
                  onClick={() => void copyText("raw-key", newRawKey)}
                  className="rounded-md bg-teal-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal-600 dark:bg-teal-500 dark:text-slate-950"
                >
                  {copiedKey === "raw-key" ? "Copied!" : "Copy Key"}
                </button>
              </div>
              <p className="mt-1.5 break-all font-mono text-xs text-teal-950 dark:text-teal-100">
                {newRawKey}
              </p>
            </div>
          )}

          {/* Tool Config Tabs */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="MCP client tools"
                className="flex flex-wrap gap-1.5"
              >
                {TOOL_TABS.map((t) => {
                  const active = toolTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setToolTab(t.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                          : "border border-slate-900/10 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-100"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => void copyText(`mcp-${toolTab}`, activeSnippet.code)}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400"
              >
                {copiedKey === `mcp-${toolTab}` ? "Copied!" : "Copy"}
              </button>
            </div>

            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {activeSnippet.hint}
            </p>
            <pre className="mt-1.5 overflow-x-auto rounded-lg bg-slate-950 px-4 py-3 font-mono text-[11px] leading-5 text-slate-200">
              <code>{activeSnippet.code}</code>
            </pre>
          </div>

          {keys.length > 0 && (
            <ul className="divide-y divide-slate-900/8 rounded-lg border border-slate-900/8 bg-[#FAFAF9] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/60">
              {keys.map((k) => {
                const isConfirming = confirmRevokeId === k.id;
                return (
                  <li
                    key={k.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {k.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {k.key_prefix}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Last used: {formatRelativeTime(k.last_used_at)} · Created{" "}
                        {formatRelativeTime(k.created_at)}
                      </p>
                    </div>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 dark:border-red-900/60 dark:bg-red-950/50">
                        <span className="text-[11px] font-medium text-red-700 dark:text-red-300">
                          Revoke?
                        </span>
                        <button
                          type="button"
                          disabled={revokingId === k.id}
                          onClick={() => void handleRevoke(k.id)}
                          className="rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {revokingId === k.id ? "..." : "Yes"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeId(null)}
                          className="px-1 py-0.5 text-[11px] text-slate-600 hover:text-slate-900 dark:text-slate-300"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeId(k.id)}
                        className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        Revoke
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
