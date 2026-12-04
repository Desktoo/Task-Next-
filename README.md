# TaskNext

**TaskNext** is a modern, full-stack task management CRUD application built with **Next.js 16**, **Drizzle ORM** + **Neon Postgres**, **shadcn/ui**, **React Hook Form**, **Nodemailer**, and **GSAP**.

## Core Features

- **Modern Animated Landing Page (`/`)** — Built with GSAP timelines, ScrollTrigger reveals, ambient glows, an interactive demo task checklist, and navigation/CTA buttons synced with `/login` and `/signup`.
- **Email & Password Authentication (`/login`, `/signup`)** — Secure registration and login using `bcryptjs` password hashing, `jose` HS256 JWT sessions stored in HttpOnly cookies, Zod validation, and Next.js 16 route protection via `proxy.ts`.
- **Email-Based Password Reset (`/reset-password`)** — Forgot-password flow powered by **Nodemailer** (Gmail SMTP) with SHA-256 hashed, single-use, 1-hour expiring reset tokens stored in PostgreSQL.
- **Task Card Workspace (`/home`)** — Protected dashboard displaying all user tasks as responsive shadcn/ui cards with:
  - Top-right **Add Task** button opening a **React Hook Form** + Zod dialog
  - **shadcn/ui Calendar** (`react-day-picker`) date picker for due dates
  - Interactive **checkboxes** to mark tasks complete with optimistic updates, strikethrough styling, GSAP micro-animations, and live completion progress stats
  - Full CRUD (create, edit, toggle complete, delete)
  - Status tabs (`All`, `Active`, `Completed`), priority filter (`LOW`, `MEDIUM`, `HIGH`), and live search
- **Clean REST API (`app/api/`)** — Strictly typed, Zod-validated App Router endpoints scoped to the authenticated user.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, Cache Components, Proxy) & React 19 |
| Language | TypeScript 5 |
| Styling & UI | Tailwind CSS v4, shadcn/ui (Radix UI primitives), Lucide Icons |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod v4, `react-day-picker`, `date-fns` |
| Animations | GSAP (`gsap` + `ScrollTrigger`) |
| Database & ORM | Neon Serverless Postgres (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`) |
| Auth & Email | `bcryptjs`, `jose` (JWT cookies), `nodemailer` |

## Folder Structure

```text
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx               # /login
│   │   ├── signup/page.tsx              # /signup
│   │   └── reset-password/page.tsx      # /reset-password (request + confirm)
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.ts          # POST /api/auth/signup
│   │   │   ├── login/route.ts           # POST /api/auth/login
│   │   │   ├── logout/route.ts          # POST /api/auth/logout
│   │   │   ├── me/route.ts              # GET  /api/auth/me
│   │   │   ├── forgot-password/route.ts # POST /api/auth/forgot-password
│   │   │   └── reset-password/route.ts  # POST /api/auth/reset-password
│   │   └── tasks/
│   │       ├── route.ts                 # GET / POST /api/tasks
│   │       └── [id]/route.ts            # GET / PATCH / DELETE /api/tasks/[id]
│   ├── home/page.tsx                    # Protected task card board
│   ├── dashboard/page.tsx               # Redirects to /home
│   ├── layout.tsx                       # Root layout & Geist fonts
│   ├── globals.css                      # Tailwind v4 & shadcn theme tokens
│   └── page.tsx                         # GSAP TaskNext landing page
├── components/
│   ├── auth/                            # AuthForm & ResetPasswordForm
│   ├── landing/                         # Navbar & LandingPage
│   ├── tasks/                           # TaskHomeBoard, TaskCard, TaskDialog
│   └── ui/                              # shadcn/ui primitives (Button, Card, Calendar, Form, Dialog, etc.)
├── db/
│   ├── index.ts                         # Drizzle + Neon serverless HTTP client
│   └── schema.ts                        # users, tasks, password_reset_tokens tables
├── drizzle/                             # Generated SQL migrations
├── lib/
│   ├── api-response.ts                  # JSON error, date parsing & task serializer
│   ├── auth.ts                          # Password hashing, JWT sign/verify, cookies
│   ├── mailer.ts                        # Nodemailer Gmail SMTP transport
│   ├── utils.ts                         # shadcn cn() utility
│   └── validators/                      # Zod schemas for auth & tasks
├── types/index.ts                       # Shared TypeScript interfaces
├── drizzle.config.ts                    # Drizzle Kit configuration
├── proxy.ts                             # Next.js 16 auth route protection
└── .env.example                         # Environment variable template
```

## Local Setup Guide

### Prerequisites

- **Node.js 20.9+** (Node 22/24 recommended)
- A **Neon PostgreSQL** database ([neon.tech](https://neon.tech))
- A **Gmail account with 2-Step Verification** and a 16-character **Google App Password** (for password reset emails)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Desktoo/Task-Next-.git
cd architech_labs
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables in `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
JWT_SECRET="replace-with-a-strong-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
SMTP_USER="your-gmail@gmail.com"
SMTP_FROM="your-gmail@gmail.com"
GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
```

> **Gmail SMTP Note:** Google rejects regular Gmail login passwords on SMTP (`535-5.7.8`). Enable 2-Step Verification on your Google account and generate a 16-character App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords). Restart `npm run dev` after saving `.env`.

### 3. Sync the Database Schema (Drizzle + Neon)

Push the schema directly to Neon (quickest for local development):

```bash
npm run db:push
```

Or run the generated SQL migrations in `drizzle/`:

```bash
npm run db:migrate
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):

- `/` — Animated TaskNext landing page
- `/signup` — Create an account (email & password)
- `/login` — Sign in (includes **Reset password?** link)
- `/reset-password` — Request a password reset email or set a new password via `?token=...`
- `/home` — Protected task card board

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle SQL migrations from `db/schema.ts` |
| `npm run db:push` | Push Drizzle schema directly to Neon |
| `npm run db:migrate` | Apply generated migrations to Neon |
| `npm run db:studio` | Open Drizzle Studio database browser |
