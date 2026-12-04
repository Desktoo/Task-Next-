import { Suspense } from "react";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Request a password reset link or set a new password for TaskNext.",
};

function ResetPasswordFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel h-[380px] w-full max-w-md animate-pulse rounded-2xl" />
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
