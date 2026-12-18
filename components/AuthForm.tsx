"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LinkTrailLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between px-4 py-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link href="/" aria-label="Back to LinkTrail home">
          <LinkTrailLogo size={28} />
        </Link>
        <ThemeToggle />
      </div>

      <main className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-slate-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
            {isSignup ? "Create Workspace" : "Welcome Back"}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {isSignup ? "Start tracking with LinkTrail" : "Sign in to LinkTrail"}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {isSignup
              ? "Create your free workspace to generate smart links and see plain-English visitor timelines."
              : "Sign in to manage your smart links and visitor timelines."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Your Name or Store
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Damisile Store"
                  className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoFocus={!isSignup}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={isSignup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? "At least 8 characters" : "Your password"}
                className="mt-1.5 w-full rounded-lg border border-slate-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
              id="auth-submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {loading
                ? isSignup
                  ? "Creating workspace..."
                  : "Signing in..."
                : isSignup
                  ? "Create Free Account"
                  : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to LinkTrail?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Create a free account
                </Link>
              </>
            )}
          </p>
        </div>
      </main>

      <p className="text-center text-xs text-slate-400 dark:text-slate-500">
        Protected by scrypt hashing &amp; HTTP-only signed session cookies.
      </p>
    </div>
  );
}
