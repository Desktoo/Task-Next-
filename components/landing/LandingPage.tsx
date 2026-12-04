"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Database,
  Filter,
  Layers,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";

gsap.registerPlugin(ScrollTrigger);

interface DemoTask {
  id: string;
  title: string;
  tag: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  completed: boolean;
}

const INITIAL_DEMO_TASKS: DemoTask[] = [
  {
    id: "demo-1",
    title: "Finalize Q4 product launch checklist",
    tag: "Product",
    priority: "HIGH",
    completed: true,
  },
  {
    id: "demo-2",
    title: "Ship PostgreSQL schema & REST endpoints under /api",
    tag: "Engineering",
    priority: "HIGH",
    completed: false,
  },
  {
    id: "demo-3",
    title: "Review onboarding flow for email & password signup",
    tag: "Auth",
    priority: "MEDIUM",
    completed: false,
  },
  {
    id: "demo-4",
    title: "Polish GSAP hero animations & keyboard shortcuts",
    tag: "Design",
    priority: "LOW",
    completed: true,
  },
];

const FEATURES = [
  {
    icon: CheckCircle2,
    title: "One-Click Checkboxes",
    description:
      "Check off tasks instantaneously with optimistic updates, subtle motion feedback, and live completion tracking.",
    accent: "from-emerald-500/20 to-teal-500/5 text-emerald-400",
  },
  {
    icon: Lock,
    title: "Secure Email & Password Auth",
    description:
      "Built-in signup and login backed by bcrypt password hashing and HttpOnly signed JWT session cookies.",
    accent: "from-indigo-500/20 to-violet-500/5 text-indigo-400",
  },
  {
    icon: Database,
    title: "PostgreSQL Ready",
    description:
      "Clean parameterized PostgreSQL queries connected straight to your DATABASE_URL from environment variables.",
    accent: "from-cyan-500/20 to-sky-500/5 text-cyan-400",
  },
  {
    icon: Layers,
    title: "Clean /api Architecture",
    description:
      "RESTful App Router endpoints cleanly organized in /api/auth and /api/tasks with Zod request validation.",
    accent: "from-violet-500/20 to-fuchsia-500/5 text-violet-400",
  },
  {
    icon: Filter,
    title: "Smart Filters & Priority",
    description:
      "Slice your queue by Active, Completed, Priority level, or instant keyword search without losing focus.",
    accent: "from-amber-500/20 to-orange-500/5 text-amber-400",
  },
  {
    icon: Zap,
    title: "Instant Full CRUD",
    description:
      "Quick-capture tasks in a single keystroke, edit details inline or in modal, and keep every list clutter-free.",
    accent: "from-rose-500/20 to-pink-500/5 text-rose-400",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Create your workspace",
    description:
      "Sign up in seconds with just your email and password. Your private task list is isolated and encrypted.",
  },
  {
    number: "02",
    title: "Capture & prioritize",
    description:
      "Add tasks with priorities and due dates. Filter by status or search across your entire backlog effortlessly.",
  },
  {
    number: "03",
    title: "Check off & ship",
    description:
      "Tick the checkbox as you finish each deliverable. Watch your completion progress climb in real time.",
  },
];

export function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [demoTasks, setDemoTasks] = useState<DemoTask[]>(INITIAL_DEMO_TASKS);

  const completedCount = demoTasks.filter((t) => t.completed).length;
  const progressPct = Math.round((completedCount / demoTasks.length) * 100);

  const toggleDemoTask = (id: string) => {
    setDemoTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );

    const row = document.querySelector(`[data-demo-task="${id}"]`);
    if (row) {
      gsap.fromTo(
        row,
        { scale: 0.985 },
        { scale: 1, duration: 0.28, ease: "back.out(2.2)" }
      );
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial entrance timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".nav-animate", {
        y: -20,
        opacity: 0,
        duration: 0.55,
      })
        .from(
          ".hero-badge",
          {
            y: 20,
            opacity: 0,
            duration: 0.5,
          },
          "-=0.25"
        )
        .from(
          ".hero-title-line",
          {
            y: 36,
            opacity: 0,
            stagger: 0.1,
            duration: 0.7,
          },
          "-=0.25"
        )
        .from(
          ".hero-subtitle",
          {
            y: 22,
            opacity: 0,
            duration: 0.55,
          },
          "-=0.35"
        )
        .from(
          ".hero-cta",
          {
            y: 18,
            opacity: 0,
            stagger: 0.08,
            duration: 0.5,
            clearProps: "transform,opacity",
          },
          "-=0.3"
        )
        .from(
          ".hero-preview-card",
          {
            y: 40,
            opacity: 0,
            scale: 0.96,
            duration: 0.85,
            ease: "power3.out",
          },
          "-=0.45"
        )
        .from(
          ".demo-task-row",
          {
            x: -16,
            opacity: 0,
            stagger: 0.07,
            duration: 0.45,
          },
          "-=0.45"
        );

      // Ambient floating glow orbs
      gsap.to(".ambient-orb-1", {
        y: -28,
        x: 18,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".ambient-orb-2", {
        y: 24,
        x: -22,
        duration: 7.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Subtle floating chip on preview card
      gsap.to(".floating-chip", {
        y: -8,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Scroll-triggered feature cards
      gsap.from(".feature-card", {
        y: 32,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#features",
          start: "top 78%",
          once: true,
        },
      });

      // Scroll-triggered workflow steps
      gsap.from(".workflow-step", {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#workflow",
          start: "top 80%",
          once: true,
        },
      });

      // Scroll-triggered bottom CTA
      gsap.from(".cta-banner", {
        y: 30,
        opacity: 0,
        scale: 0.98,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".cta-banner",
          start: "top 85%",
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen flex flex-col">
      {/* Ambient background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="bg-grid-pattern absolute inset-0 opacity-60" />
        <div className="ambient-orb-1 absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="ambient-orb-2 absolute top-1/3 right-1/6 h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[130px]" />
      </div>

      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <div className="hero-badge inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                <span>Next.js 16 + shadcn/ui + GSAP Task Manager</span>
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                <span className="hero-title-line block">Organize work.</span>
                <span className="hero-title-line block bg-gradient-to-r from-indigo-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  Check it off fast.
                </span>
              </h1>

              <p className="hero-subtitle mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                TaskNext gives you a calm, blazing-fast workspace to plan
                priorities, track due dates, and check off completed tasks —
                powered by secure email/password authentication and PostgreSQL.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/signup"
                  className="hero-cta group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition-all hover:brightness-110"
                >
                  Sign up free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/login"
                  className="hero-cta inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07]"
                >
                  Log in
                </Link>
              </div>

              <div className="hero-cta mt-8 flex items-center gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Full CRUD REST API</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-indigo-400" />
                  <span>PostgreSQL Backend</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  <span>Instant Checkboxes</span>
                </div>
              </div>
            </div>

            {/* Interactive Live Task Preview Card */}
            <div id="preview" className="relative lg:col-span-6">
              <div className="floating-chip absolute -right-2 -top-5 z-10 hidden items-center gap-2 rounded-full border border-emerald-400/30 bg-[#0d141b]/95 px-3.5 py-1.5 text-xs font-medium text-emerald-300 shadow-lg backdrop-blur-md sm:flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Try checking a task below!</span>
              </div>

              <div className="hero-preview-card glass-panel relative rounded-2xl p-5 shadow-2xl shadow-black/60 sm:p-6">
                {/* Window top bar */}
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 font-mono text-xs text-slate-400">
                      tasknext / today
                    </span>
                  </div>
                  <span className="rounded-md bg-indigo-500/15 px-2.5 py-1 font-mono text-xs font-medium text-indigo-300">
                    {completedCount}/{demoTasks.length} done
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Sprint completion</span>
                    <span className="font-mono text-slate-200">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Interactive checklist */}
                <ul className="mt-5 space-y-2.5">
                  {demoTasks.map((task) => (
                    <li
                      key={task.id}
                      data-demo-task={task.id}
                      className={`demo-task-row group flex items-center gap-3.5 rounded-xl border px-3.5 py-3 transition-all ${
                        task.completed
                          ? "border-white/[0.05] bg-white/[0.02]"
                          : "border-white/[0.08] bg-white/[0.04] hover:border-indigo-400/40"
                      }`}
                    >
                      <label className="relative flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleDemoTask(task.id)}
                          aria-label={`Mark "${task.title}" as ${
                            task.completed ? "incomplete" : "complete"
                          }`}
                          className="peer sr-only"
                        />
                        <span className="flex h-5 w-5 items-center justify-center rounded-md border border-slate-500/70 bg-slate-900/80 transition-all peer-checked:border-emerald-400 peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400">
                          <Check
                            className={`h-3.5 w-3.5 text-white transition-transform duration-200 ${
                              task.completed ? "scale-100" : "scale-0"
                            }`}
                            strokeWidth={3}
                          />
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => toggleDemoTask(task.id)}
                        className="flex-1 text-left"
                      >
                        <p
                          className={`text-sm font-medium transition-colors ${
                            task.completed
                              ? "text-slate-500 line-through"
                              : "text-slate-100"
                          }`}
                        >
                          {task.title}
                        </p>
                      </button>

                      <span
                        className={`hidden rounded-md px-2 py-0.5 text-[11px] font-medium sm:inline-block ${
                          task.priority === "HIGH"
                            ? "bg-rose-500/15 text-rose-300"
                            : task.priority === "MEDIUM"
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-slate-500/20 text-slate-300"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Synced with PostgreSQL API
                  </span>
                  <Link
                    href="/signup"
                    className="font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    Create your own list →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-indigo-400">
              Built for Momentum
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything you need in a modern task manager
            </h2>
            <p className="mt-4 text-slate-400">
              Clean architecture under the hood, crisp animations up front — ready
              to ship and extend from day one.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="feature-card glass-panel group rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/35"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow Section */}
        <section
          id="workflow"
          className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Simple Workflow
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              From idea to checked-off in three steps
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="workflow-step relative rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7"
              >
                <span className="font-mono text-3xl font-bold text-indigo-400/40">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
          <div className="cta-banner relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-600/25 via-[#111526] to-cyan-500/15 px-6 py-14 text-center sm:px-12">
            <h2 className="mx-auto max-w-xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to clear your backlog with TaskNext?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm text-slate-300 sm:text-base">
              Sign up with your email and password to launch your personal task
              dashboard in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition-transform hover:scale-[1.02]"
              >
                Sign up free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckSquare className="h-4 w-4 text-indigo-400" />
            <span className="font-semibold">TaskNext</span>
          </div>
          <p>Built with Next.js, shadcn/ui, Tailwind CSS, and GSAP.</p>
        </div>
      </footer>
    </div>
  );
}
