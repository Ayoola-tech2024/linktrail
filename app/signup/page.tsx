import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create Account",
  alternates: {
    canonical: "/signup",
  },
};

async function SignupGate() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }
  return <AuthForm mode="signup" />;
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthForm mode="signup" />}>
      <SignupGate />
    </Suspense>
  );
}
