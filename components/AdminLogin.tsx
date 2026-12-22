"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF9] dark:bg-[#090D16]">
      <header className="border-b border-slate-900/8 bg-[#FAFAF9]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090D16]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Back to TrueTraffic home">
            <TrueTrafficLogo size={28} />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[420px] rounded-2xl border border-slate-900/8 bg-white p-7 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)] sm:p-8 dark:border-slate-800/90 dark:bg-slate-900/80 dark:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.5)]">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
            Admin Access
          </p>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
            Sign in to TrueTraffic
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Enter your admin password to view platform-wide links and timelines.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-1 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              id="admin-login-submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
