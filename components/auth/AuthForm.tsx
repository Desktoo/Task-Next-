"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthFormProps {
  mode: "login" | "signup";
}

interface FieldErrors {
  name?: string[];
  email?: string[];
  password?: string[];
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cardRef = useRef<HTMLDivElement>(null);

  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".auth-animate", {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
      });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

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

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Authentication failed. Please try again.");
        if (data.details) {
          setFieldErrors(data.details);
        }
        return;
      }

      const redirectParam = searchParams.get("redirect");
      const safeRedirect =
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.startsWith("//")
          ? redirectParam
          : "/home";

      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={cardRef}
      className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12"
    >
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="bg-grid-pattern absolute inset-0 opacity-50" />
        <div className="absolute -top-24 left-1/3 h-[380px] w-[380px] rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[320px] w-[320px] rounded-full bg-cyan-500/15 blur-[120px]" />
      </div>

      {/* Back to landing */}
      <div className="auth-animate mb-6 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to TaskNext
        </Link>
      </div>

      {/* Shadcn Auth Card */}
      <Card className="auth-animate glass-panel w-full max-w-md rounded-2xl shadow-2xl shadow-black/50">
        <CardHeader className="items-center pt-7 text-center sm:px-8">
          <Link
            href="/"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/25"
          >
            <CheckSquare className="h-6 w-6 text-white" strokeWidth={2.4} />
          </Link>

          <CardTitle className="mt-4 text-2xl font-bold text-white">
            {isSignup ? "Create your TaskNext account" : "Welcome back"}
          </CardTitle>
          <CardDescription className="mt-1">
            {isSignup
              ? "Sign up with your email and password to start organizing tasks."
              : "Log in with your email and password to open your task board."}
          </CardDescription>
        </CardHeader>

        <CardContent className="sm:px-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isSignup && (
              <div className="auth-animate space-y-1.5">
                <Label htmlFor="name">
                  Full name{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="pl-10"
                  />
                </div>
                {fieldErrors.name?.[0] && (
                  <p className="text-xs text-rose-400">{fieldErrors.name[0]}</p>
                )}
              </div>
            )}

            <div className="auth-animate space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
              {fieldErrors.email?.[0] && (
                <p className="text-xs text-rose-400">{fieldErrors.email[0]}</p>
              )}
            </div>

            <div className="auth-animate space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? "At least 8 characters" : "••••••••"}
                  className="pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password?.[0] && (
                <p className="text-xs text-rose-400">
                  {fieldErrors.password[0]}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="auth-animate group mt-2 w-full bg-gradient-to-r from-indigo-500 to-violet-500 font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {isSignup ? "Creating account..." : "Signing in..."}
                  </span>
                </>
              ) : (
                <>
                  <span>{isSignup ? "Sign up" : "Log in"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="auth-animate justify-center border-t border-white/[0.07] pt-5 pb-7 text-sm text-muted-foreground sm:px-8">
          {isSignup ? (
            <>
              Already have an account?&nbsp;
              <Link
                href="/login"
                className="font-medium text-indigo-400 transition-colors hover:text-indigo-300"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              Don&apos;t have an account?&nbsp;
              <Link
                href="/signup"
                className="font-medium text-indigo-400 transition-colors hover:text-indigo-300"
              >
                Sign up
              </Link>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
