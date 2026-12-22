"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrueTrafficLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { authClient } from "@/lib/auth/client";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const { error: socialError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (socialError) {
        setError(socialError.message || "Google sign-in failed");
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not start Google sign-in. Please try again.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignup) {
        const { error: signUpError } = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          callbackURL: "/dashboard",
        });

        if (signUpError) {
          setError(signUpError.message || "Could not create account");
          setLoading(false);
          return;
        }
      } else {
        const { error: signInError } = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: "/dashboard",
        });

        if (signInError) {
          setError(signInError.message || "Invalid email or password");
          setLoading(false);
          return;
        }
      }

      router.push("/dashboard");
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
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50">
            {isSignup ? "Create your TrueTraffic account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {isSignup
              ? "Start tracking smart links and visitor timelines in seconds."
              : "Sign in to your TrueTraffic workspace."}
          </p>

          <button
            type="button"
            id="auth-google-btn"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700/80 dark:bg-slate-950/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-900/8 dark:bg-slate-800" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              or
            </span>
            <span className="h-px flex-1 bg-slate-900/8 dark:bg-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Name or Store
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Damisile Store"
                  className="mt-1 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={isSignup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? "At least 8 characters" : "Your password"}
                  className="w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] py-2 pl-3.5 pr-14 text-sm text-slate-900 outline-none transition-colors focus:border-teal-600 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2.5 inline-flex items-center text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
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
              disabled={loading || googleLoading}
              className="mt-1 inline-flex h-10 w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {loading
                ? isSignup
                  ? "Creating account..."
                  : "Signing in..."
                : isSignup
                  ? "Create Free Account"
                  : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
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
                New to TrueTraffic?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Create a free account
                </Link>
              </>
            )}
          </p>

          <p className="mt-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
            By continuing, you agree to TrueTraffic&apos;s{" "}
            <Link
              href="/terms"
              className="underline transition-colors hover:text-slate-600 dark:hover:text-slate-300"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="underline transition-colors hover:text-slate-600 dark:hover:text-slate-300"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
