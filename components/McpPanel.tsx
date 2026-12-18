"use client";

import { useEffect, useState, type FormEvent } from "react";

interface ApiKeyRow {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
}

interface McpPanelProps {
  appOrigin: string;
}

export function McpPanel({ appOrigin }: McpPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const mcpUrl = `${appOrigin}/api/mcp`;
  const mcpConfigJson = JSON.stringify(
    {
      mcpServers: {
        linktrail: {
          url: mcpUrl,
          headers: {
            Authorization: `Bearer ${newRawKey || "<YOUR_LINKTRAIL_API_KEY>"}`,
          },
        },
      },
    },
    null,
    2
  );

  useEffect(() => {
    if (!expanded || loaded) return;
    fetch("/api/keys")
      .then((res) => (res.ok ? res.json() : { keys: [] }))
      .then((data: { keys?: ApiKeyRow[] }) => {
        setKeys(data.keys ?? []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [expanded, loaded]);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(id);
      window.setTimeout(
        () => setCopiedKey((prev) => (prev === id ? null : prev)),
        1800
      );
    } catch {}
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
        setError(data.error || "Could not create API key");
        setCreating(false);
        return;
      }

      setKeys((prev) => [data.key!, ...prev]);
      setNewRawKey(data.rawKey);
      setName("");
      setCreating(false);
    } catch {
      setError("Network error while creating API key");
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
    if (res.ok) {
      setKeys((prev) => prev.filter((k) => k.id !== id));
    }
  };

  return (
    <section className="rounded-xl border border-slate-900/10 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Connect AI Agents (MCP Server)
            </h2>
            <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
              New
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Let Cursor, Claude, or Windsurf create Smart Links and read your visitor timelines.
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
          <form onSubmit={handleCreate} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Key name (e.g. Cursor, Claude Desktop)"
              aria-label="API key name"
              required
              className="h-9 min-w-[200px] flex-1 rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              id="create-api-key-btn"
              disabled={creating}
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {creating ? "Generating..." : "Generate API Key"}
            </button>
          </form>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          {newRawKey && (
            <div className="rounded-lg border border-teal-600/30 bg-teal-50/70 p-3 dark:border-teal-500/30 dark:bg-teal-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-teal-900 dark:text-teal-200">
                  Copy your new key now — it won&apos;t be shown again.
                </p>
                <button
                  type="button"
                  onClick={() => copyText("raw-key", newRawKey)}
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

          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                MCP Config (Cursor / Claude / Windsurf)
              </p>
              <button
                type="button"
                onClick={() => copyText("mcp-json", mcpConfigJson)}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400"
              >
                {copiedKey === "mcp-json" ? "Copied!" : "Copy JSON"}
              </button>
            </div>
            <pre className="mt-1.5 overflow-x-auto rounded-lg bg-slate-950 px-4 py-3 font-mono text-[11px] leading-5 text-slate-200">
              <code>{mcpConfigJson}</code>
            </pre>
          </div>

          {keys.length > 0 && (
            <ul className="divide-y divide-slate-900/8 rounded-lg border border-slate-900/8 bg-[#FAFAF9] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/60">
              {keys.map((k) => (
                <li
                  key={k.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {k.name}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-slate-400">
                      {k.key_prefix}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevoke(k.id)}
                    className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                  >
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
