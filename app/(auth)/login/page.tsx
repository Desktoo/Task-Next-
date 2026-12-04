import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your TaskNext workspace.",
};

function AuthLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel h-[420px] w-full max-w-md animate-pulse rounded-2xl" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoadingFallback />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
