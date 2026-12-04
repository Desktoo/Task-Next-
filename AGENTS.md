<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## TaskNext Project Guidelines

### Overview & Folder Structure

- App name: **TaskNext** — a full-stack task manager CRUD app with email/password auth, password reset, checkable task cards, and a GSAP landing page.
- Keep all backend endpoints under `app/api/` (`app/api/auth/*` and `app/api/tasks/*`).
- Auth pages live under the route group `app/(auth)/` (`/login`, `/signup`, `/reset-password`).
- The primary authenticated workspace is `/home` (`app/home/page.tsx`); `/dashboard` redirects to `/home`.
- Keep shared utilities in `lib/`, Zod schemas in `lib/validators/`, shared types in `types/index.ts`, database code in `db/`, and shadcn/ui primitives in `components/ui/`.

### Environment Variables

- **Never edit, overwrite, or commit `.env`.** Treat `.env` as user-managed only.
- Document any new environment variables with safe placeholder values in `.env.example` (kept tracked via `!.env.example` in `.gitignore`).

### Database (Drizzle ORM + Neon)

- Use **Drizzle ORM** (`drizzle-orm/neon-http`) with `@neondatabase/serverless` — **do not introduce Prisma**.
- Schema lives in `db/schema.ts` (`users`, `tasks`, `password_reset_tokens`, `priority` enum); client lives in `db/index.ts`; CLI config lives in `drizzle.config.ts`.
- After editing `db/schema.ts`, run `npm run db:generate` to emit SQL migrations under `drizzle/` and remind the user to run `npm run db:push` or `npm run db:migrate`.

### Auth, Sessions & Email

- Email/password auth uses `bcryptjs` + `jose` HS256 JWTs stored in HttpOnly `tasknext_session` cookies (`lib/auth.ts`).
- Signup collects **email and password only** (no full name field on the form). Switch links between `/login`, `/signup`, and `/reset-password` should be plain clickable links rather than full buttons.
- Route protection uses Next.js 16 `proxy.ts` (not deprecated `middleware.ts`), guarding `/home` and `/dashboard` and redirecting signed-in users from `/login` and `/signup` to `/home`.
- Password reset emails use **Nodemailer** (`lib/mailer.ts`, explicit `smtp.gmail.com:465` SSL) with `SMTP_USER` / `SMTP_FROM` and `GMAIL_APP_PASSWORD` (spaces stripped automatically), storing SHA-256 hashed 1-hour single-use tokens in `password_reset_tokens`.

### UI, Forms & Animations

- Use **shadcn/ui** primitives under `components/ui/` for all app UI (Cards, Buttons, Checkboxes, Dialogs, Popovers, Calendar, Form, Tabs, Select, Badges, Inputs).
- Task creation/editing (`components/tasks/TaskDialog.tsx`) uses **React Hook Form** (`useForm` + `zodResolver`) with shadcn `Form` primitives and the shadcn `Calendar` + `Popover` (`modal`) date picker.
- Task completion checkboxes on `/home` (`components/tasks/TaskCard.tsx`) update optimistically via `PATCH /api/tasks/[id]` and revert on failure.
- When animating UI elements with **GSAP**, avoid CSS `transition-all` on animated buttons (use `transition-colors` in `components/ui/button.tsx`) and always pass `clearProps: "transform,opacity"` (and clean up tweens/contexts on unmount) so React 19 / Next.js 16 route transitions never leave elements stuck at `opacity: 0`.

### Next.js 16 (`cacheComponents: true`) Conventions

- Wrap Server Components that read cookies/DB (`app/home/page.tsx`) and Client Components that call `useSearchParams()` (`app/(auth)/*`) in `<Suspense>`.
- In `GET` Route Handlers, call `await cookies()` / `getSessionFromCookies()` **outside** `try/catch` so Next.js prerender bail-outs are not caught and logged as errors during `next build`.
- Always `await params`, `await searchParams`, and `await cookies()`.
- Verify changes with `npx tsc --noEmit` and `npm run lint` before finishing.
