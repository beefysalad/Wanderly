# Trip Stages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in this session, without subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trips get stages, their own people, picture and ideas, optional dates, a today view and a shareable recap (#278, #240).

**Architecture:** Only decisions are stored (`TripStatus`, answers, ideas, votes); stages come from one pure helper fed by dates and the clock. Answers travel with each trip in the group responses; ideas have their own endpoint and query. The trip page gains a first tab whose content depends on the stage.

**Tech Stack:** Next.js 16, React 19, TypeScript, Prisma 7, TanStack Query, RHF + Zod, Ably, Vitest. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-25-trip-stages-design.md`

## In short

- Part 0: remove the budget, as its own PR, because the issue now asks for that. Task 0.
- Part 1: optional dates, stages, answers, lock-in, trip covers. Tasks 1 to 7.
- Part 2: ideas and votes. Tasks 8 and 9.
- Part 3: today view and recap. Tasks 10 to 12. Task 13 finishes docs and checks.
- Each part is complete by itself. If time or quality runs out, stop after a finished part.
- Two PRs into `dev`: `feat/remove-budget`, then `feat/trip-stages` built on top of it, holding everything else. Merge them in that order. Nothing is merged for the user.

## Global Constraints

- Follow CLAUDE.md: route, service and repository layers; Zod on every body; `queryKeys.ts`; Kit parts; no native pickers; ID-only live events; no AI attribution.
- No `npm install`, no `prisma migrate dev` or `deploy`, never touch the `.env` database. `prisma generate` and `prisma validate` are fine.
- Guests are read-only and no response gains an email.
- Copy: Deciding, Locked in, Happening now, Wrapped, Cancelled; Going, Maybe, Can't; "Dates to be decided"; "No dates yet".
- Icons from `lucide-react`; every motion has a still state; touch targets at least 44px.
- Run tests and builds one after the other, never together.

## Review Focus

- An undated trip reaching code that expects dates (home, profile, group card, add sheet, activity form, exports): no crash, no "Invalid Date". Task 2.
- Two members locking in, or planning the same idea, at once: one notice, one activity. Tasks 4 and 8.
- Page left open past midnight or a plan's end: stage, now and next move on. Task 10.
- Nobody answered: a new expense starts with the members. Everyone said Can't: it starts with nobody picked, and quick add opens the full form. Tasks 3 and 10.
- Someone leaves or deletes their account, even while their vote is saving: upcoming trips drop them, started trips keep them. Tasks 3 and 8.

## Before starting

- [ ] `git fetch`, then `git status`. If anything but `design/` is uncommitted, leave it all alone and run `git worktree add ../wanderly-trip-stages -b feat/remove-budget origin/dev`. Otherwise branch in the main checkout. After Task 0 is pushed, create `feat/trip-stages` from `feat/remove-budget`.
- [ ] In a worktree, copy packages with `cp -cR <main>/node_modules .` (a copy, not a link: `prisma generate` writes inside it). Don't copy `.env`.
- [ ] Copy both drafts to `docs/superpowers/specs/2026-12-25-trip-stages-design.md` and `docs/superpowers/plans/2026-12-25-trip-stages.md`; commit `docs: plan trip stages` as the first commit on `feat/trip-stages`.
- [ ] Check whether `src/app/components/pages/Trip/poster/` is on `origin/dev`. Steps marked **[poster]** apply only if it is. If not, don't copy it; note the expected conflicts in `TripSheets.tsx`, `useTripActions.ts` and `Trip/index.tsx` in the PR.

### Task 0: Remove the budget (own PR)

**Files:** Delete `src/app/(app)/group/[groupId]/trip/[tripId]/budget/`, `api/trips/[tripId]/budgets/`, `pages/Budget/`, `src/hooks/useBudgets.ts`. Modify `tripTabs.ts` and test, `TripPanel.tsx`, `TripSheets.tsx` (delete message), `queryKeys.ts`, `realtime.ts`, `refresh.ts`, `lostAccess.ts`, `publish.ts` and tests, `shared/types`, admin database page, `useDbStats.ts`, `api/admin/db/repository.ts`, `money.css`, `PrivacyPolicy.tsx`, `CLAUDE.md`, `README.md`.

- [ ] Test: `parseTabParam("budget")` is `null`, so the default tab opens; `budget:changed` is no longer a valid event.
- [ ] Keep the `Budget` model, table and rows. No migration. Deleting a trip or activity still handles them through the existing relations.
- [ ] Use judgment on the remaining matches of `git grep -i budget`: the onboarding travel style and the already-sent comeback email stay.
- [ ] Privacy policy: stop listing budgets as something people add, but say that budgets saved earlier are still stored; update its date.
- [ ] tsc and lint, tests, then `build:ci`. Commit `feat: remove the trip budget`, push, edit the PR the workflow opens. It says "Part of #278".

### Task 1: Schema and migration

**Files:** Modify `prisma/schema.prisma`. Create `prisma/migrations/20261225180000_trip_stages/migration.sql` (must sort after the newest folder on dev).

**Produces:**

```prisma
enum TripAnswerValue { going maybe no }

model TripAnswer {
  id        String          @id @default(cuid())
  tripId    String
  userId    String?
  /// Kept when the account is deleted, so a finished trip's recap doesn't change.
  tempName  String?
  answer    TripAnswerValue
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt
  @@unique([tripId, userId])
  @@index([userId])
}
model TripIdea {
  id          String   @id @default(cuid())
  tripId      String
  title       String   @db.VarChar(80)
  createdById String?
  tempName    String?
  activityId  String?  @unique
  createdAt   DateTime @default(now())
  @@index([tripId, createdAt])
  @@index([createdById])
}
model TripIdeaVote {
  id        String   @id @default(cuid())
  ideaId    String
  userId    String?
  createdAt DateTime @default(now())
  @@unique([ideaId, userId])
  @@index([userId])
}
```

Relations: trip and idea parents `onDelete: Cascade`; every user link and `TripIdea.activityId` `onDelete: SetNull`. `Trip`: `startDate DateTime?`, `endDate DateTime?`, `coverImage String?`. No enum changes.

- [ ] Edit the schema; run `npx prisma validate` and `npx prisma generate`.
- [ ] Generate SQL with `npx prisma migrate diff --from-schema <origin/dev copy> --to-schema prisma/schema.prisma --script` (check flags with `--help`; it compares files only).
- [ ] Add at the end, and confirm nothing in the file drops a table, column or enum value:

```sql
-- "Ongoing" now comes from the dates; a trip marked so by hand counts as locked in.
UPDATE "Trip" SET "status" = 'finalized' WHERE "status" = 'ongoing';

-- Prisma can't express these. Every existing row has both dates, so they pass.
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_dates_together" CHECK (("startDate" IS NULL) = ("endDate" IS NULL));
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_locked_has_dates" CHECK ("status" <> 'finalized' OR "startDate" IS NOT NULL);
```

- [ ] Commit `feat: add the trip stages schema` together with Task 2, so every commit type-checks.

### Task 2: Optional dates

**Files:** Create `api/trips/lockTrip.ts` with test. Modify `src/shared/types/index.ts`, `shared/tripDates.ts` and its test, `api/groups/repository.ts`, `api/groups/transformers.ts`, `api/groups/[groupId]/trips/{schemas,repository,services}.ts` and tests, `api/trips/repository.ts`, `api/trips/[tripId]/activities/services.ts`, `api/trips/[tripId]/export/ics/services.ts`, `src/hooks/useTrips.ts`, `pages/CreateTrip/*`, `pages/EditTrip/EditTripForm.tsx`, `shared/TripForm/TripFields.tsx`, `pages/Trips/index.tsx`, `pages/Group/GroupTrips.tsx`, `pages/Dashboard/{index,ComingUp,NextTripHero,NextTripFields,TripCalendar}.tsx`, `shared/AppShell/AddSheet.tsx`, `pages/Profile/index.tsx`, `pages/ActivityForm/*`, the add-activity page, `pages/Trip/components/*`.

**Produces, in `tripDates.ts`:**

- In `lockTrip.ts`: `withTripLock<T>(tripId: string, userId: string, work: (tx: Prisma.TransactionClient, trip: LockedTrip) => Promise<T>): Promise<T>`. It reads the trip's group, then in one transaction locks the `GroupMember` row (`FOR SHARE`), then the `Trip` row (`FOR UPDATE`), checks the group is still the same, and throws `NotFoundError` or `ForbiddenError` when either is missing. `LockedTrip = { id; groupId; name; startDate: Date | null; endDate: Date | null; status; groupOwnerId: string }`. Every write that depends on dates, stage or membership validates against this trip, not one read earlier: trip create excepted, trip update, activity create and move, answers, ideas, votes, planning.
- Lock order everywhere is memberships, then trips in id order, then their children. `withDeadlockRetry(work)` in the same file reruns a transaction up to 3 times on a deadlock or write conflict; `withTripLock`, leaving, account deletion and trip deletion use it. Live events and notices go out after it settles, once.
- `Trip.startDate?: string`, `Trip.endDate?: string`; the API leaves both out when unset.
- `type Dated<T extends Trip> = T & { startDate: string; endDate: string }`, `hasDates<T extends Trip>(trip: T): trip is Dated<T>`.
- `undatedTrips(trips: TripWithGroup[]): TripWithGroup[]`: not cancelled, newest first.
- `upcomingTrips`, `pastTrips`, `monthCells`, `nextTripLine` skip undated trips. `tripWhen` returns "No dates yet"; `shortRange` and `fullRange` return "Dates to be decided". `tripLength` and `daysToGo` take a dated trip.

- [ ] Write failing tests:

```ts
const undated = { ...trip, startDate: undefined, endDate: undefined };
expect(hasDates(undated)).toBe(false);
expect(tripWhen(undated, today)).toBe("No dates yet");
expect(fullRange(undated, today)).toBe("Dates to be decided");
expect(upcomingTrips([undated], today)).toEqual([]);
expect(pastTrips([undated], today)).toEqual([]);
expect(undatedTrips([undated])).toEqual([undated]);
expect(monthCells(2026, 11, [undated], today).every((c) => !c || c.bands.length === 0)).toBe(true);
```

- [ ] Schema tests: create accepts both dates or neither (missing or `null`), rejects one alone and never turns `null` into 1970; update accepts `{ startDate: null, endDate: null }`, rejects only one `null`, and still accepts a lone real date.
- [ ] Service tests: a lone date on an undated trip is a `ValidationError`; clearing dates with activities throws "Move or delete this trip's plans before clearing its dates"; clearing on a `finalized` trip throws "Open the trip up again before clearing its dates"; adding an activity to an undated trip throws "Set the trip's dates first"; ICS export of an undated trip is a `ValidationError`; creating a `finalized` (or old `ongoing`) trip without dates, and one PATCH that both clears dates and locks, are refused.
- [ ] Implement inside `withTripLock`: work out the resulting dates and status from the locked row plus the update, where `null` clears and a missing field keeps (`!== undefined`, not `??`), then validate the pair, the order, the activities and the lock rule together. Repositories take an optional `tx`. Test the order of calls with a mocked `tx`.
- [ ] Forms: `ChipField` "When?" with "Pick dates" and "Not sure yet" (form value `undecided: boolean`). Edit hides "Not sure yet" when the trip has activities or is locked in. Editing no longer sends `status`.
- [ ] Screens: "No dates yet" section on Trips (after Upcoming) and in Home's Coming up; cancelled undated trips stay with the cancelled ones; `GroupTrips` puts undated trips after dated ones ahead; `AddSheet` falls back to the newest undated trip and offers Activity only for a dated one; the add-activity page shows a `StateCard` "Pick the dates first" linking to edit; Day, Timeline, Calendar and both exports are hidden without dates. Until Task 6 adds the Overview, an undated trip opens on Expenses, also for a stale `?tab=daily` link or when someone else clears the dates. The image and calendar exporters take a dated trip only; without **[poster]** that includes the old `drawTrip.ts`, whose `parseDateInput` would quietly use today.
- [ ] Run `npx tsc --noEmit`, lint and tests. Commit `feat: let a trip start without dates`.

### Task 3: Answers and the trip's people

**Files:** Create `api/trips/[tripId]/answer/{route,schemas,services,repository}.ts` with tests, `api/trips/tripEnded.ts` with test, `shared/tripPeople.ts` with test, `src/hooks/useTripAnswer.ts`. Modify group and trip includes and transformers, `api/groups/{services,repository}.ts` (leave), `api/admin/users/repository.ts` and tests, `src/shared/realtime.ts`, `src/lib/realtime/refresh.ts`, `ExpenseForm/index.tsx`, `useExpenseForm.ts`.

**Produces:**

- `Trip.answers?: { userId?: string; name: string; imageUrl?: string; answer: "going" | "maybe" | "no" }[]` in list, detail, create and update responses. Name falls back to the part before "@", then `tempName`, then "Former member"; never an email.
- `PUT /api/trips/[tripId]/answer`, body `{ answer }`, members only.
- `tripEnded(endDate: Date | null, now: Date): boolean`: true from 36 hours after the stored end date, when the last day is over everywhere. Only decides whether the server still accepts answers, ideas and votes. 
- `tripStarted(startDate: Date | null, now: Date): boolean`, in the same file: true from 14 hours before the stored start date, when the first day begins somewhere. Decides what is kept when someone leaves. Test both just before, at and after the boundary, and with `null`.
- `tripPeople(trip: Trip, group: Group): AvatarPerson[]` and `tripMemberEmails(trip: Trip, group: Group): string[]`, both by the spec's rule, both possibly empty. Former members count only in `tripPeople`, and only once the trip has started. The second lists current members only.
- `answerGroups(trip, group): { going; maybe; no; waiting }`, each `AvatarPerson[]`.
- Live event `answer:changed` (trip event) makes `groups.all` stale; no toast.

- [ ] Tests for people: some going; none going but one Can't; everyone Can't gives nobody; nobody answered gives all members; a former member still counts in `tripPeople` on a finished trip but isn't in `tripMemberEmails`.
- [ ] Service tests: a non-member is forbidden; cancelled gives "This trip is cancelled"; ended gives "This trip is over"; on a `finalized` trip, going to no and no to going each send one `trip_updated` notice, while maybe to no and an unchanged answer send none, judged against the value read under the lock; a `planning` trip never notifies.
- [ ] Leave and account deletion: in one transaction, delete the membership first (this waits for a vote being saved, which holds it `FOR SHARE`), then lock the affected trips in id order, read their dates under that lock, and remove the person's answers and votes where `tripStarted` is false. For an account, the affected trips are all those it created or has answers, ideas, votes, expenses, splits or payments on, including in groups it has left; they are locked before any of their rows change. Leaving only touches that group's trips. Account deletion also copies the name to `tempName` on kept answers and on ideas. Test: another group's answers stay; a started trip keeps its answers; a later date change doesn't bring a former member into the expense default.
- [ ] `useTripAnswer(groupId, tripId)` patches the cached trip at once and restores it on failure.
- [ ] `ExpenseForm` takes `trip` from `group.trips`; a new expense defaults `splitWith` to `tripMemberEmails`, and starts empty when that is empty. The form renders only once the group and trip have loaded; a missing trip shows the page's not-found state. The Split step asks for at least one person when nothing was preselected. Editing is unchanged. Its default date becomes the local day (`dayKey(new Date())`), as the UTC one is yesterday in the early morning in Asia.
- [ ] Checks as in Task 2. Commit `feat: let members say if they're going`.

### Task 4: Stages and locking in

**Files:** Replace `src/lib/utils/tripStatus.ts` and test. Create `shared/tripStage.ts` with test. Modify trip `schemas`, `repository`, `services` and tests, `realtime.ts`, `refresh.ts`, `announcement.ts`, `StatusPill.tsx`, `TripTicket.tsx`, `TripFields.tsx`, `CreateTrip`, `TripHero.tsx`, `TripSheets.tsx`, `useTripActions.ts`, `base.css`.

**Produces:**

- `type StoredStatus = "planning" | "finalized" | "cancelled"`; the API maps `ongoing` to `finalized` on the way in and out.
- `type TripStage = "deciding" | "locked" | "live" | "wrapped" | "cancelled"`, `tripStage(trip: Trip, now: Date): TripStage`, `STAGE_LABEL: Record<TripStage, string>`.
- `lockChecklist(trip, group): { key: "dates" | "place" | "answers" | "plans"; label: string; detail: string; ok: boolean }[]`.
- `StatusPill({ trip, today })`, classes `s-deciding` (paper), `s-locked` (amber), `s-live` (green), `s-wrapped` (paper), `s-cancelled` (grey).
- Live event `trip:locked`, toast "Ana locked in a trip".

- [ ] Stage tests:

```ts
expect(tripStage({ ...soon, status: "planning" }, today)).toBe("deciding");
expect(tripStage({ ...soon, status: "finalized" }, today)).toBe("locked");
expect(tripStage({ ...running, status: "planning" }, today)).toBe("live");
expect(tripStage({ ...lastDayToday, status: "planning" }, today)).toBe("live");
expect(tripStage({ ...endedYesterday, status: "finalized" }, today)).toBe("wrapped");
expect(tripStage({ ...running, status: "cancelled" }, today)).toBe("cancelled");
expect(tripStage({ ...undated, status: "finalized" }, today)).toBe("deciding");
```

- [ ] Service tests: locking an undated trip throws "Set the trip's dates before locking it in"; locking sends one `trip_updated` notice titled "Trip locked in", saying "{name} locked in '{trip}'"; locking twice sends none the second time; a second lock that finds the row already `finalized` under the lock sends none; the name falls back to the part before "@".
- [ ] `useTripActions` replaces `changeStatus` with `lockIn`, `reopen`, `cancelTrip`, `bringBack`. The menu offers those that fit the stage. Lock and cancel ask with `ConfirmSheet`.
- [ ] Lock sheet copy: title "Lock in {trip}?", body "Everyone in {group} will be told it's happening, {dates}." plus "Still no answer from {names}." when some are missing.
- [ ] `TripTicket` shows the trip's people, the stage and the group's name, with "3 of 6 answered" while deciding.
- [ ] Remove the status picker, status sheet and old `.s-*` rules. Search public copy for "Finalized" and "Ongoing" and correct it.
- [ ] Checks. Commit `feat: replace trip status with stages`.

### Task 5: Trip pictures

**Files:** Create `api/trips/[tripId]/cover/{route,services}.ts` with test, `shared/Kit/art/TripPicture.tsx`, `shared/tripScheme.ts` with test, `pages/Trip/components/TripCoverSheet.tsx`. Modify `api/upload/image/repository.ts`, `listTripImages`, `listGroupImages`, transformers, `useTrips.ts`, `TripTicket`, `TripRow`, `TripHero`, `NextTripHero`.

**Produces:** `Trip.coverImage?: string`; `tripScheme(tripId: string, groupScheme?: string): string`; `TripPicture({ trip })`; `useSetTripCover`, `useRemoveTripCover`.

- [ ] Tests: `tripScheme` is stable for an id and never equals the group's scheme for all schemes in `vibes.ts`; cover service mirrors the group one (non-member, demo group, failed write deletes the new file, old file deleted after success); `isImageInUse` finds a trip cover; deleting a trip or group lists its trip covers.
- [ ] Reuse `useCoverPhoto`, `CoverField`, `readImageForm`, `storeImage(file, "cover")` and the `upload` limiter. Share the sheet body with `CoverSheet` instead of copying it.
- [ ] **[poster]** Pass the trip's picture to `loadPicture`.
- [ ] Checks. Commit `feat: give trips their own picture`.

### Task 6: Overview tab shell

**Files:** Modify `tripTabs.ts` and test, `useTripTab.ts`, `Trip/index.tsx`, `TripPanel.tsx`, `TripHero.tsx`, `GuestTrip/index.tsx`. Create `pages/Trip/overview/Overview.tsx`, `shared/AppShell/styles/stages.css`, `src/hooks/useNow.ts`.

**Produces:**

- `tripTabs({ stage, dated, guest }): { id: TabType; label: string }[]` with new first id `overview`, labelled "Today" when live, "Recap" when wrapped, else "Overview". No `daily`, `schedule` or `calendar` when undated; no `daily` when locked.
- `resolveTab(tab: TabType | null, tabs): TabType`: the tab if offered, otherwise `overview`.
- `useNow(): Date`: updates each minute and when the page becomes visible again. Dashboard, Trips, Group, Profile and `TripHero` use it in place of `useMemo(() => new Date(), [])`.

- [ ] Tests for each stage, undated, guest, and `resolveTab("daily", lockedTabs) === "overview"`.
- [ ] The day picked on Calendar opens Day, or Overview when locked, on that day.
- [ ] Wrapped Overview passes no `hero` and the recap card carries the `trip-<id>` morph name; other tabs keep the hero. Only one element has that name at a time.
- [ ] Cancelled: a card "This trip is cancelled" with "Bring it back" for members.
- [ ] Checks. Commit `feat: open trips on an overview`.

### Task 7: Deciding and Locked in views

**Files:** Create in `pages/Trip/overview/`: `Deciding.tsx`, `LockedIn.tsx`, `AnswerPicker.tsx`, `WhosIn.tsx`, `ReadyCard.tsx`.

- [ ] Match the mockup's classes (`seg`, `who`, `ready`, `split2`) in `stages.css`, scoped to `.app` and phone first; on laptops the sections sit in the existing two-column layout.
- [ ] Undated: the ready card's button is "Set the dates first" and links to edit.
- [ ] Locked: `DayView` under "The plan"; fields "Going" and "Days with plans"; "Open it up again".
- [ ] Guest: same data, no buttons.
- [ ] `WhosIn` with the answer buttons also sits below the plan when locked in and at the end of Today, since answers can change until the trip ends.
- [ ] Until Part 3 exists, Overview shows `DayView` and `WhosIn` for a live or wrapped trip, with the usual hero and the label "Overview", so Part 1 can ship alone.
- [ ] Browser check at 390px and 1440px: deciding undated, deciding dated, locked, cancelled, guest. Commit `feat: show who's in and what's left before a trip`.
- [ ] Part 1 check: `npm run lint`, `npm run test`, then `npm run build:ci`.

### Task 8: Ideas API

**Files:** Create `api/trips/[tripId]/ideas/{route,schemas,services,repository,transformers}.ts` with tests, `ideas/[ideaId]/route.ts`, `ideas/[ideaId]/vote/route.ts`, `ideas/[ideaId]/plan/route.ts`. Modify `activities/services.ts` to export `assertWithinTrip` and `announceNewActivity`, plus `realtime.ts`, `refresh.ts`, `queryKeys.ts`.

**Produces:**

- `TripIdea = { id; title; by: string; createdById?: string; votes: number; voted: boolean; activity?: { id: string; date: string }; createdAt: string }`.
- `GET /ideas` (members, matching guests, public demo, as expenses do); `POST { title }`; `DELETE /ideas/[id]`; `PUT /ideas/[id]/vote { voted: boolean }`; `POST /ideas/[id]/plan { date }`.
- `queryKeys.ideas.{all, trip(tripId), list(tripId, viewer: "member" | "guest")}`, as `voted` depends on who asks; live event `idea:changed` (item event). Activity events also make the trip's ideas stale. Add ideas to `LIVE_KEYS` and `forgetTrip`. `group:updated` also makes `ideas.all` stale, because leaving removes votes; account deletion publishes `group:updated` to the person's groups if it doesn't already.

- [ ] Test the JSON a guest gets: no email anywhere; a guest token for another group is refused; the demo trip is read-only.
- [ ] Tests: title trimmed, 1 to 80; the adder's vote is counted; voting twice counts once and unvoting twice is fine; order is votes then oldest; an idea from another trip is "Idea not found"; only its author or the group owner deletes; guests get no write; cancelled and ended trips refuse new ideas, votes and planning; planning outside the dates or undated is refused; planning a planned idea is a conflict and leaves no extra activity.
- [ ] Plan inside `withTripLock`: re-read the idea, refuse if it has an activity, create the activity and link it. Publish `activity:created` and send the usual notice once.
- [ ] Checks. Commit `feat: add trip ideas and votes`.

### Task 9: Ideas on the page

**Files:** Create `src/hooks/useTripIdeas.ts`, `pages/Trip/overview/{IdeaList,IdeaRow,AddIdea,PickDaySheet}.tsx`, `ideaCache.ts` with test. Modify `Deciding.tsx`, `LockedIn.tsx`.

- [ ] Votes update at once and restore on failure (test the pure cache patch: count, `voted`, order).
- [ ] Deciding: full list, add field (RHF + Zod), "Put it on a day" or "On the plan, Feb 12". Undated trips say "Set the dates to put ideas on a day".
- [ ] Locked: "Ideas still open" with "Add" on each, and the add field, also when there are none.
- [ ] Vote button: `aria-pressed`, label "Vote for {title}". Delete asks with `ConfirmSheet`.
- [ ] Empty: "No ideas yet. Add the first one."
- [ ] Browser check, then the Part 2 check as in Task 7. Commit `feat: collect and vote on trip ideas`.

### Task 10: Today view

**Files:** Create `pages/Trip/overview/{Today.tsx,nowNext.ts,nowNext.test.ts,todaySpend.ts,todaySpend.test.ts,QuickExpenseSheet.tsx,useQuickExpense.ts}`.

**Produces:** `nowNext(plans: Activity[], now: Date): { now?: Activity; until?: string; next?: Activity }` (`until` is "HH:mm", when known); `spentOn(expenses: Expense[], day: string): number`, summed in cents.

- [ ] Tests: between start and end; no end lasts until the next start, two hours at most; ticked plans are skipped; at the exact end it is over; two running plans give the later start; untimed plans are neither; before the first plan only `next`; `spentOn` compares the stored picked day.
- [ ] Now card: Directions (`mapsSearchUrl`) only with a place; Mark done through `toggleDone`. Nothing on: "Nothing on right now". No plans: "Free day".
- [ ] Quick expense builds its values with `expensePayload` and saves with `useCreateExpense`; the button is off while saving so a double tap adds one. Link "More options" to the full form. With an empty split the button goes to the full form instead.
- [ ] Guests: no expense button or ticks.
- [ ] Checks. Commit `feat: lead with today while a trip is on`.

### Task 11: Recap

**Files:** Create `pages/Trip/overview/{Recap.tsx,RecapCard.tsx,recapStats.ts,recapStats.test.ts}`.

**Produces:** `recapStats(trip, group, expenses): { days: number; people: number; total: number; average: number | null; payers: { name: string; amount: number }[]; paymentsLeft: number }`.

- [ ] Tests: totals add up in cents; guest and former payers are included; a payer who left shows a name or "Former member", never an email; an expense with no splits owes nothing; the payer's own share and confirmed shares aren't left, pending ones are; no expenses gives zeros and hides the money blocks; money spent with nobody counted as going gives `average: null`, and the page and the image leave it out; no answers counts all members.
- [ ] Match the mockup's card. "Payments left" links to Expenses. The most voted idea shows only with at least one vote.
- [ ] Expenses still loading show a skeleton, never "₱0"; a failed load uses `StateMessage`.
- [ ] Checks. Commit `feat: wrap a finished trip in a recap`.

### Task 12: Share the recap

**Files:** Create `pages/Trip/recapImage/{draw.ts,RecapSheet.tsx,useRecapImage.ts,content.ts,content.test.ts}`.

- [ ] `recapLines(stats, trip, group, showMoney): { value: string; label: string }[]`; test that with money off no value or label mentions it, and that no member name appears.
- [ ] Draw 1080 by 1350 on a canvas with the app's fonts, the trip's picture and the logo. **[poster]** Move its font, picture and share code to a shared place and reuse it; otherwise write the small loader here, with a landscape when the cover can't be read.
- [ ] Sheet: preview, "Show money" switch, on at first; Share where files can be shared, otherwise Download. Closing the share menu is not an error. A late drawing never replaces a newer one.
- [ ] Look at real output: long name, with and without cover, money on and off. Then the Part 3 check. Commit `feat: share a trip recap as an image`.

### Task 13: Finish

- [ ] Privacy policy and its date are updated within each part, before its check: answers, trip covers and what leaving or deletion keeps in Part 1; ideas and votes in Part 2; recap sharing in Part 3. Terms only if untrue. Update CLAUDE.md: stages, optional dates, trip pictures, data model. Check How to, FAQ and Features for old trip wording.
- [ ] Set `scripts/seed-demo-trip.ts` aside unless types break; never run it.
- [ ] `npx tsc --noEmit` and lint together, then `npm run test`, then `npm run build:ci`.
- [ ] Browser at 390px and 1440px: every stage, as member and guest, with the scratchpad harness extended for the new routes. Record what wasn't checked.
- [ ] Codex reviews the diff in three parts; verify each point before changing anything; rerun checks.
- [ ] Push, reuse the PR the workflow opens into `dev`, and say at the top that it includes the budget PR's commit until that one is merged. "Closes #278" and "Closes #240" only if all their boxes are done. Watch CI. Don't merge.
- [ ] Tell the user: run `npx prisma migrate deploy` against their development database before trying it; production migrates by itself on release.
