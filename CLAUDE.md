# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

This file is the single source of truth for conventions. Design specs and implementation plans for the ongoing cleanup live in `docs/superpowers/specs/` and `docs/superpowers/plans/`; read the relevant spec before large changes (the cleanup spec's tracking table and "Handoff Notes" record what is migrated and known gotchas).

## Repository Shape

Single Next.js 15 App Router app (Node 22.12+), not a monorepo. No workspaces, no `packages/*`.

- `src/app/` — routes (`page.tsx`, `layout.tsx`, `loading.tsx`) and API routes (`src/app/api/**/route.ts`). Signed-in routes live in the `(app)` route group, public ones in `(site)`, login and register in `(auth)`.
- `src/app/components/pages/<Feature>/` — route-specific, logic-heavy components (e.g. `Trip`, `Expenses`, `Dashboard`).
- `src/app/components/shared/<Feature>/` — components reused across routes (e.g. `ExpenseForm`, `Modal`).
- `src/hooks/` — TanStack Query hooks (`useTrips`, `useExpenses`, ...). Imported as `@/src/hooks/...`.
- `src/shared/types/` — shared TS types. Imported as `@/src/shared/types`.
- `src/components/` — app-wide providers only (`auth-provider.tsx`, `realtime-provider.tsx`). Imported as `@/src/components/...`.
- `src/lib/` — singletons and utilities: `prisma.ts`, `firebase-admin.ts`, `axios.ts`, `logger.ts`, `rate-limit.ts`, `prisma-errors.ts`, `guest-session.ts`, `pending-invite.ts`, `app-info.ts`, `auth/server.ts` (Better Auth), `auth/session.ts`, `auth/with-auth.ts`; `utils.ts` holds only `cn()`. Small pure helpers go in `utils/<purpose>.ts` (`time.ts`, `redirect.ts`, `apiErrorMessage.ts`, `errorCode.ts`, ...), one purpose per file, and the `.ics` exporter is in `export/` (the itinerary image is made in `pages/Trip/poster/`: plain text in `content.ts`, positions in `posterLayout.ts`, painting in `draw.ts`). Imported as `@/src/lib/...`.
- `prisma/` — `schema.prisma` and migrations.
- `scripts/` — one-off maintenance scripts run with `tsx`, not part of the app runtime, plus `build.mjs` (the `npm run build` entry point).

Import aliasing: `tsconfig.json` maps `@/*` → repo root (`./*`), so everything under `src/` is imported with the `src` segment included — `@/src/lib/...`, `@/src/components/...`, `@/src/hooks/...`, `@/src/shared/types` all follow the same pattern consistently.

## Common Commands

```bash
npm run dev              # next dev --turbopack
npm run build            # scripts/build.mjs: prisma generate, prisma migrate deploy only when VERCEL_ENV=production, next build
npm run build:ci         # prisma generate && next build (never migrates) — what CI runs
npm run start
npm run lint             # eslint
npm run test             # vitest run (tests are colocated as *.test.ts next to the source)
npm run test:watch

npm run db:generate      # prisma generate
npm run db:migrate       # prisma migrate dev — do not run unless the user asks
npm run db:studio
```

Vitest is configured in `vitest.config.mts` with the `@/*` alias. Coverage is intentionally focused: service-layer tests (repository mocked) and schema tests, added per feature as it is migrated to the service/repository layering below. Most un-migrated features still have no tests — don't assume coverage exists for a file just because the runner does. CI (`.github/workflows/checks.yml`) runs lint, test, and `build:ci` on every PR.

Do not run `prisma migrate dev`/`deploy` or `npm install` unless the user explicitly asks — tell them the exact command instead.

## Environment Variables

`.env.example` lists every variable the app reads (copy it to `.env`); real values live only in `.env` (gitignored) and the hosting dashboard. Categories: sign-in (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`), Firebase, until the move off it is finished (`FIREBASE_*`, `NEXT_PUBLIC_FIREBASE_*`), Postgres/Neon (`DATABASE_URL`), image storage on Cloudflare R2 (`R2_*`, `NEXT_PUBLIC_IMAGE_BASE_URL`), live updates (`ABLY_API_KEY`), email (`RESEND_API_KEY`), `ADMIN_EMAILS`, `ADMIN_UIDS`, `GUEST_TOKEN_SECRET`, `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`, Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_HOSTNAMES`), app flags. Browser-exposed vars must be `NEXT_PUBLIC_`-prefixed; everything else must stay server-only. When you add a required variable, add it to `.env.example` in the same PR.

## Frontend Patterns

- Server Components by default; add `"use client"` only for state/effects/interactivity.
- Forms: React Hook Form + Zod resolvers (see `AuthForm`, `ExpenseForm`, `EditProfile` for the pattern).
- Server state: TanStack Query hooks in `src/hooks/`. Every query key comes from `src/hooks/queryKeys.ts` (queries, invalidations, live updates, optimistic `setQueryData`); never write a key array inline. Mutations go through a hook in `src/hooks/` that owns its invalidations, not raw `api.post`/`patch`/`delete` in components. Queries that depend on an id from the URL pass `enabled: !!id`. Components handle loading explicitly and check `blockingQuery(...)` (`shared/StateMessage/loadError.ts`) before their not-found branch, rendering `<StateMessage variant='error' query={failed} what='…' />` (or `StateCard` inside the app chrome) so a 500 or dropped connection offers a retry instead of "not found".
- HTTP: shared Axios instance at `src/lib/axios.ts`. Show a failed request with `apiErrorMessage(err, "fallback")` (`src/lib/utils/apiErrorMessage.ts`), never Axios's own `err.message`. Image uploads go through `useImageUpload`, or `useCoverPhoto` for a group cover; both shrink the photo in the browser first (`shrinkImage`).
- UI primitives: the app's own parts in `components/shared/Kit/` (`Btn`/`BtnLink`, `Field`, `ChipField`, `pickers/DateField`, `TimeField` and `OptionField`, `BottomSheet`, `ConfirmSheet`, `Hero`, `EmptyCard`, ...) and `components/shared/Cards/`; use those before writing new markup, and never a native `type='date'`, `type='time'` or `<select>` in the signed-in app. Icons via `lucide-react`. No shadcn/ui components are installed any more; ask before adding one.
- Live updates (Ably): `RealtimeProvider` (mounted by the signed-in and guest-group layouts only, so public pages never load Ably) opens one connection, refetches what each event makes stale (`src/lib/realtime/refresh.ts`) and shows toasts for the group a page marks as open with `useGroupUpdates(groupId)`. Events (`src/shared/realtime.ts`) carry IDs only; toast wording comes from cached data (`announcement.ts`). Losing access (`group:left`, or a 403/404 on a refetch) drops the cached group or trip (`lostAccess.ts`).
- Auth state: `useCurrentUser` (`src/hooks/useCurrentUser.ts`) reads the single `AuthProvider` (`src/components/auth-provider.tsx`) mounted in the root layout; don't add `onAuthStateChanged` subscriptions in components. Which routes are public, guest-only (login/register) or protected is decided in `shared/routeAccess.ts`; public routes skip `AuthGuard` entirely so their server HTML is the page, not a spinner.
- The privacy policy and terms (`pages/Legal`) describe what the app really does. When a change stores, shares or tracks something new, adds a third-party service or changes what guests or account deletion can touch, update them and their `updated` date in the same PR.
- Public pages (landing, features, how it works, about, FAQ, reviews, how to, privacy, terms) live in the `src/app/(site)/` route group, whose layout renders `shared/Site/SiteShell` (header, phone menu, footer) once so it stays put between pages. Each page body is wrapped in `SitePage` and built from `PageHero`, `PageEnd` and the helpers in `Site/text.tsx`. Login, register, forgot password and reset password are one screen (`pages/Auth`) drawn by `src/app/(auth)/layout.tsx`; their `page.tsx` files only set metadata.
- The public site is styled by the plain stylesheets in `shared/Site/styles/`, not Tailwind: everything is scoped to `.site` (set by `SiteRoot`), written for phones first, and must not leak into the signed-in app. Numbers that feed CSS (`--i` for stagger, `--share`) are the one accepted use of inline styles.
- Public-site motion: entrances are markup only (`data-in="up|blur|scale|mask|tilt|bar"`, `data-count`, `data-par`) and `SitePage` runs them. Scroll-linked effects are `Painter`s registered with `Site/engine/scrollEngine.ts` (read layout in `measure`, only write styles in `paint`); don't add scroll listeners or framer-motion scroll hooks there. Never tie reading to scrolling (no text that lights up or appears word by word as you scroll). Everything needs a still state for `prefers-reduced-motion`. Keep it cheap: give a painter an `area` so it rests off screen, move whole `Sheet`s rather than shapes inside an SVG, and put `will-change` only under `[data-live]` in `styles/performance.css`. `engine/deviceFit.ts` marks slow devices with `data-lite`, which drops blurs and idle motion. Link between public pages with `SiteLink`, which plays the page transition.
- Logo: `public/wanderly.svg` (Sunbird). The app icons (`src/app/icon.svg`, `apple-icon.png`, `favicon.ico`, `public/icon-*.png`) are rendered from the same drawing.
- Public `page.tsx` files stay Server Components (no `"use client"`; stateful parts live in client leaf components) and each exports its own `metadata` (title + description). The root layout's `title.template` appends "| Wanderly"; the landing page uses `title.absolute` to spell its own out.
- `src/app/(app)/layout.tsx` renders `shared/AppShell/AppFrame` once (sidebar on laptops, tab bar and Add sheet on phones), so it stays put between pages. Pages render `AppShell` (`back`, `right`, `hero`, `below`, `dock`), or `FormPage` for a form and `StateCard` for a loading, error or not-found state. Guests (group code, no account) use `GuestShell` and reuse the same page bodies with a `guest`/`readOnly` prop rather than separate copies; never show a guest member emails or payment details. Pages without navigation (invite, guest join, maintenance, errors) use `SoloPage`.
- The signed-in and guest app is styled by the plain stylesheets in `shared/AppShell/styles/`, not Tailwind utilities: everything is scoped to `.app` (set by `AppRoot`), sits in `@layer components` and is written for phones first, with laptop rules in `laptop.css`. Inline styles are only for the variables made by `cssVars({ c, i, p })` (colour, stagger index, progress). Trip status labels come from `src/lib/utils/tripStatus.ts`, and each group's colour scheme picks its landscape in `Kit/art/`. Show a group's picture with `GroupPicture` (cards and rows) or `CoverScene` (the top of a page): they use its cover photo when it has one.
- Signed-in motion: page changes are React view transitions, with `Kit/morph.ts` naming the picture shared by a card and its page (`group-<id>`, `trip-<id>`; one element per name on a page). Going back pushes with `transitionTypes: ["nav-back"]`. Scroll effects are `Painter`s on the public site's `scrollEngine` (see `Kit/heroMotion.ts`), never new scroll listeners, and everything has a still state for `prefers-reduced-motion` and `data-lite`.
- Trip stages: `tripStage` (`shared/tripStage.ts`) works out Deciding, Locked in, Happening now, Wrapped or Cancelled from the stored status and the dates; never compare `trip.status` in a component. The trip page's first tab (`pages/Trip/overview/`) leads with what matters at that stage. A trip can have no dates: check `hasDates(trip)`, which narrows it to `Dated`, before using them. "Who's on this trip" is `tripPeople`, or `tripMemberEmails` for an expense's default split.
- A trip's picture is its own cover photo or a landscape picked from its id, never the group's: use `tripPicture(trip, group)`. Images people share (`pages/Trip/poster/`, `pages/Trip/recapImage/`) share their fonts, pictures and share menu through `pages/Trip/image/`; the recap image never names members.
- Ask before anything destructive with `ConfirmSheet`; never use `window.confirm`/`alert` or a centred dialog. Menus and pickers open in `BottomSheet`; give it `anchor` (the id of the button that opens it) and on laptops it becomes a small menu beside that button.
- Keep page-level components in `src/app/components/pages/<Feature>/index.tsx` small: state, effects and submit logic go in a sibling `use<Feature>.ts` hook, pure logic in a tested plain `.ts` file, and sub-sections in `components/` (see `EditProfile`, `GuestJoin`). Split instead of adding to the file when a component crosses ~300 lines.

## Design & UX Conventions

- Aesthetic: flat and bold: navy ground, solid blocks of amber, orange, blue and paper, the public site's display font at large sizes, illustrated landscapes and large rounded corners. No heavy shadows; gradients only inside the landscapes and the shade over them.
- Mobile-first: every view must work on a phone (touch targets, readable text). Navigation is a bottom bar on mobile, often hidden on detail sub-pages.
- Icons: `lucide-react` at consistent sizes. Notifications to the user: `sonner` toasts, drawn by `shared/Toaster` as one capsule at the top that counts what's waiting and opens into a list. Call `toast` from `sonner` as usual, but never mount Sonner's own `Toaster`; its options such as `action` aren't drawn.
- Conditional class names: `cn()` from `src/lib/utils.ts`; no inline styles beyond the CSS variables described above.

## Backend / API Patterns

- Route handlers live at `src/app/api/**/route.ts`; larger features split business logic into a sibling `services.ts` (e.g. `expenses/services.ts`, `groups/services.ts`) — keep that split, don't inline heavy logic back into the route handler.
- Use Next's dynamic route params (`context.params`) for path segments — do not parse `req.nextUrl.pathname` manually to extract IDs.

### Service / Repository Layering (target pattern)

Existing `services.ts` files call Prisma directly and mix business logic with data access in one file (e.g. `expenses/services.ts` is 1,028 lines doing both). Going forward, split new and touched features into three layers:

- **Route handler** (`route.ts`) — thin. Parses `context.params`, validates the body with Zod, calls the service, maps the result to an `NextResponse`. No business logic, no Prisma imports.
- **Service** (`services.ts`) — business logic and orchestration only: enforcing rules (e.g. "guests can't create expenses"), coordinating multiple repositories, computing derived values (e.g. expense-split math). Services call repositories, never `prisma` directly.
- **Repository** (new — e.g. `repository.ts` or `<feature>.repository.ts` next to `services.ts`) — the only place that imports `@/src/lib/prisma` and issues Prisma calls for that feature. One function per query/mutation (`findTripById`, `createExpense`, `listExpensesByGroup`, ...), typed inputs/outputs, no business rules.

Migrate a feature to this shape when you're already making a non-trivial change to it — don't do a drive-by refactor of unrelated `services.ts` files just to add the repository layer.
- **Validate every request body with Zod before using it.** Migrated features (Profile, Reviews, Groups, Expenses, Payments, Activities, Admin config) validate with a colocated `schemas.ts` and `.parse()` in the route, with `handleApiError` mapping failures to a 400. Don't assume every route is migrated just because most are — check the feature's `schemas.ts` before treating an unfamiliar route as a template. New/edited routes must define a schema and `.parse()` the body before touching Prisma. Note `z.coerce.date()` turns `null` into 1970-01-01 — guard date fields with a non-empty string/number check first (see `groups/[groupId]/trips/schemas.ts`).
- Auth: wrap protected routes with `withAuth` (signed-in session required) or `withOptionalAuth` (`src/lib/auth/with-auth.ts`) for routes that also serve guests. Guests present a server-signed `X-Guest-Token` (issued by `POST /api/groups/validate-code`, 24h); the wrapper verifies it and exposes `context.guestGroupId`, but services must still compare that id with the group/trip actually being accessed (see `verifyGuestTripAccess`). Services take the signed-in person as a `Caller`. The raw group code is never sent on data requests and never logged.
- Sessions: Better Auth keeps them in the database behind an HttpOnly cookie. `readSession(req)` (`src/lib/auth/session.ts`) is the only way routes read one; it also refuses changes sent from other sites, so never call `getAuth().api.getSession` directly. Better Auth's HTTP endpoints are closed except the short allowlist in `api/auth/[...all]/route.ts`; add to it only on purpose. Passwords are written only through `api/auth/repository.ts`, which ends other sessions in the same transaction. `User.lastLoginAt` changes on a real login only. The browser reads the session with `useSession`.
- Leftovers of the move off Firebase, to remove about 90 days after the switch: `auth/firebase-trade/`, `auth/oldFirebaseSession.ts`, `firebase-admin.ts`, `admin/users/firebase.ts`. `auth/firebasePassword.ts` stays while anyone still has a password made there.
- Admin routes call `assertAdmin(req)` (`src/app/api/admin/guard.ts`): an account whose user id is in `ADMIN_UIDS` or whose verified email is in `ADMIN_EMAILS`. Destructive admin actions must call `auditAdminAction`. There is no shared password anymore.
- Rate limiting: wrap public or guessable routes with `withRateLimit(name, handler)` (`src/lib/rate-limit.ts`, Upstash Redis; fails open if Redis is unset). Add a new limiter to the `LIMITERS` table there.
- Bot check: reviews and email sign-up need a Cloudflare Turnstile token. The form renders `shared/Turnstile` with `useTurnstile` (call `renew()` after every submit; tokens work once) and the route calls `assertHuman(req, token, action)` (`src/lib/turnstile.ts`), which fails closed. Email sign-up goes through `POST /api/auth/register`, which creates the user and their password together; Better Auth's own sign-up endpoint is closed because it skips the check.
- Live updates: after a write succeeds, services call `publishToGroup` / `publishToUsers` (`src/app/api/realtime/publish.ts`) with a typed, IDs-only event; it runs in `after()`, never throws, and sends to each current member's own channel (plus the group's guest channel, except for events guests may not read, listed there). Delete first, publish, then notify. Browsers get a one-channel, listen-only pass from `POST /api/realtime/token`; `ABLY_API_KEY` stays on the server.
- Email: only `src/lib/email/send.ts` talks to Resend (news goes out by hand as a Resend broadcast, see `scripts/comeback-email/`). Write a message in `email/messages.ts` with `buildEmail` (HTML and text, everything escaped) and send it with `emailLater`, which runs after the response and never throws. Never put text one person typed into an email to an address they haven't proved is theirs (see `firstName`). Password resets go through `useForgotPassword`, and the emailed link opens `/reset-password` with a one-use token after the `#`; only the token's hash is stored.
- Images: only `src/lib/image-storage.ts` talks to R2, and every upload goes through `storeImage` (`src/lib/store-image.ts`), which checks, resizes and strips metadata. When a change replaces or deletes something with an image, read the image addresses before the write and call `deleteUnusedImages` after it succeeds; it never throws and keeps files that are still used somewhere.
- Changes that depend on a trip's current state (stage, dates, answers, ideas, its cover) run inside `withTripLock` (`src/app/api/trips/lockTrip.ts`), which locks the trip's row, rechecks membership and hands over the fresh row. Publish and notify after it returns. `assertTripOpen` refuses changes to cancelled and finished trips.
- Member permissions: edits to expenses and un-marking payments are enforced in services with `assertCanModify` (`src/app/api/groups/permissions.ts`): the item's creator/owner-user or the group owner. Activities and the group cover stay open to all members.
- Prisma access goes through the singleton in `src/lib/prisma.ts`. Business decisions belong in `services.ts`, not the route handler or the Prisma call site.
- Use `logger` (`src/lib/logger.ts`) instead of raw `console.*` in `src/` — ESLint's `no-console` enforces this; only the logger and the legacy cleanup report are exempt (`eslint.config.mjs`). Pass caught errors as-is (`logger.error("…", error)` or `{ error }`): outside development it writes one JSON line per entry, serialising `Error` values at any depth to `{ name, message, stack, cause }` plus their own fields, and sends `warn`/`error` to `console.warn`/`console.error`. `logger.debug` is dropped when `NODE_ENV=production`.

## Data Model

Core Prisma models: `User` → `Group` (via `GroupMember`) → `Trip` → `Activity`/`Expense`. Expenses split via `ExpenseSplit`, settlements via `ExpensePayment`/`PaymentLog`. The `Budget` table is left over from a removed feature: nothing reads or writes it, and it is kept only until it is safe to drop. Admin/system config lives in `AppConfig` (key/value), including maintenance mode, "what's new" content and `account-changes-paused` (`assertAccountChangesOpen` in `admin/config/accountPause.ts` refuses new accounts and password changes while it is on). `Session`, `Account` and `Verification` are Better Auth's tables, first filled from Firebase by `scripts/import-firebase-users.ts` (never run it after the switch). `FirebaseTrade` records old Firebase sessions already swapped for ours. A trip's stored status is what the group decided (`planning`, `finalized` for locked in, or `cancelled`; `ongoing` is no longer written), and its dates are both set or both empty, always set once locked in (check constraints in the `trip_stages` migration). `TripAnswer` holds who is going, `TripIdea`/`TripIdeaVote` the ideas; an idea put on a day links to its `Activity`. Check `prisma/schema.prisma` directly for current fields/relations rather than relying on this summary for anything non-trivial.

Deleting a user must not change what other members see. Relations from shared rows to `User` (trip creator, expense payer/creator, split, payment, payment-log payer/payee) are nullable with `onDelete: SetNull`, and the admin delete (`admin/users/repository.ts`) copies the user's name onto them first (`ExpenseSplit.tempName`, `ExpensePayment.tempName`, `Expense.tempPaidBy`, `PaymentLog.payerName`/`payeeName`) in the same transaction. A trip without a creator reads "Former member" and the group owner may delete it. Groups the user owns pass to the longest-standing other member, and only groups nobody else is in are deleted. Only the user's own rows (memberships, notifications) cascade. Leaving a group or deleting an account also removes that person's answers and idea votes on trips that haven't started (`trips/forgetChoices.ts`); on trips that have, they stay with the name copied to `tempName`. New relations to `User` on shared data should follow the same pattern.

## Things Not to Propagate

These exist in the codebase today — don't use them as the template for new code:
- API routes with no Zod validation.
- `services.ts` files calling Prisma directly instead of going through a repository (see **Service / Repository Layering** above).
- One-off debug/repro scripts committed at the repo root — put throwaway scripts in `scripts/` or don't commit them.
- Growing an existing 500+ line page component further instead of splitting it.

## Git Conventions

Do not add Claude Code / AI attribution to commit messages or pull request descriptions (no `Co-Authored-By: Claude`, no "Generated with Claude Code" footer, etc.). Commits and PRs from this repo should read as if written by the developer alone.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
