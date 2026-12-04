"use client";

import Link from "next/link";
import { ArrowRight, CheckSquare } from "lucide-react";

export function Navbar() {
  return (
    <header className="nav-animate sticky top-0 z-50 border-b border-white/[0.06] bg-[#07080d]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105">
            <CheckSquare className="h-5 w-5 text-white" strokeWidth={2.4} />
          </span>
          <span>
            Task<span className="text-indigo-400">Next</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a
            href="#features"
            className="transition-colors hover:text-white"
          >
            Features
          </a>
          <a
            href="#workflow"
            className="transition-colors hover:text-white"
          >
            How it works
          </a>
          <a
            href="#preview"
            className="transition-colors hover:text-white"
          >
            Live Preview
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="group inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:bg-indigo-400"
          >
            Sign up
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
