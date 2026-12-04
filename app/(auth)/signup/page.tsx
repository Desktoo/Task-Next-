import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a free TaskNext account to manage your tasks.",
};

function AuthLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel h-[480px] w-full max-w-md animate-pulse rounded-2xl" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthLoadingFallback />}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
