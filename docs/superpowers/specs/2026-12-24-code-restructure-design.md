# Code Restructure Before the UI Redesign

Date: 2026-12-24
Status: Approved

## Why

A total UI redesign is coming. Before that, the code should be easy to change: small components, logic that isn't tied to a screen, services and repositories used consistently, and helpers that are easy to find. The hooks, helpers and backend from this work carry over to the new UI; some of the split layout pieces will be replaced.

The September cleanup (`2026-09-22-code-cleanup-design.md`) already did most of this. This spec covers what is left, including much of issue #177.

## Goals

- Every database query lives in a repository. Routes stay thin and services hold the rules.
- Components don't call the API directly. They use hooks from `src/hooks/`.
- The big components are split into a small main file, a hook for the logic, and separate UI pieces.
- Each helper file has one clear job.

## Non-goals

- Any visual change. Layout, text and styling stay as they are.
- Socket code (`socket*.ts`, `useSocket*`, `socket-provider.tsx`, the `wanderlynodejs` server). Parked. Only an import path may change.
- Moving to feature folders.
- One calendar export instead of two (issue #191), because it changes how exports work.
- Database schema changes, new packages, and splitting screens that are already small.
- Removing the old `Header` and `Footer`. The invite page still uses them until the redesign.

## What would make this a failure

- A screen behaves differently in a way not listed under "Behaviour changes".
- Files are split only to reduce line counts, leaving pieces that can't be understood alone.

## Approaches considered

- **A. Clean up within the current folders (chosen).** Covers everything asked for without moving most files. Some split UI pieces will be replaced by the redesign.
- **B. Reorganize by feature.** Easier to navigate, but moves hundreds of files and conflicts with open branches, for little gain in quality.
- **C. Only separate the logic.** Least work, but leaves the large components whole.

## The work

One PR based on `dev`, with a separate commit for each numbered item, in this order.

### 1. Backend: group codes and errors

- Split `src/lib/utils/groupCode.ts`: the query moves to `groups/repository.ts`, and the generator moves next to the groups service.
- Creating a group retries with a new code if another request takes the same code first. The generator never returns the demo trip's code.
- `handleApiError` maps Prisma `P2002` to 409 and `P2025` to 404, instead of 500.
- `with-auth.ts` returns `{ error }` like every other route, instead of `{ message }`.
- `reviews/route.ts` uses `withRateLimit`, and its body schema moves to `reviews/schemas.ts`. The form imports it from there. Successful responses no longer carry the `X-RateLimit-*` headers, which the app doesn't read.

### 2. Backend: one profile endpoint

`PATCH /api/user/profile` is merged into `PATCH /api/profile`, and the `user/profile` folder is deleted.

- The merged endpoint also accepts `lastSeenWhatsNew`, `hasCompletedOnboarding` and `referralSource`.
- Name and photo are always saved to Firebase and then synced to the database. Requests with only other fields don't call Firebase.
- `photoURL` is the one photo field; onboarding switches to it from `imageUrl`.
- Limits use the larger existing values (bio 2000, travel style 200), so nothing accepted today is rejected.
- A user with no database row yet is created by the normal sync before the update.

### 3. Helpers

| Today | After |
|---|---|
| `lib/helper.ts` | `lib/app-info.ts` (environment, version) and `lib/auth/get-token.ts` |
| `lib/utils.ts` | keeps `cn()` (shadcn expects it there); time formatting moves to `lib/utils/time.ts`, redirect check to `lib/utils/redirect.ts` |
| `lib/utils/exportSchedule.ts` (898 lines) | `lib/export/`: PNG drawing, text wrapping, calendar file, and one shared download function |
| 10+ hand-written API error lookups | `lib/utils/apiErrorMessage.ts`, taking `unknown` and a fallback message |

Export code stays loaded only when the user clicks export.

### 4. Hooks

- `useImageUpload` holds the upload call, file checks and state now repeated in the profile, onboarding and receipt QR uploads.
- `useProfile.ts` gains the onboarding and "What's new" updates; a new `useWhatsNew` hook loads its config.
- `useGroups.ts` gains `useValidateGroupCode` for guest join.

### 5. Components: groups and joining

- **Invite page (300 lines):** `useInviteJoin` for the logic, plus a shared page frame and the invite and error cards. The duplicate join block and the branch that can never run are removed.
- **GuestJoin (249):** `useGuestJoin`, `CodeInput`, `GuestNameForm`.
- **EditGroupModal (256):** `useEditGroupForm`, `VibePicker`, `EmojiField`, `EditGroupHeader`.
- **Group (186):** `useGroupActions` and `GroupModals`.

### 6. Components: budget and profile

- **BudgetForm (237):** `useBudgetForm`, plus amount, category/status and activity fields. The unused `onCancel` prop is removed.
- **Profile (222):** `useProfileForm`, with the "what changed" logic as a tested function, and `ProfileAlerts`.

Main component files should end up around 150 lines or less. That is a guide, not a rule.

## Behaviour changes

Everything else must behave as it does now.

1. **Onboarding name and photo stick.** Today they are saved only to the database, so a later profile edit overwrites them with the older Firebase values.
2. **Invalid invites stop retrying.** The invite page's code retries the join each time it fails. It will try once and show the error.
3. **Invites aren't joined twice.** The saved invite code is cleared after joining, and the dashboard handles a failed join.
4. **Clearer errors.** Some forms show "Request failed with status code 400". They will show the server's message.

## Checking the work

- For each part: lint, type check, all tests pass. `npm run build:ci` passes before the PR opens.
- New tests, written before the code moves, for logic that has none: group code retry, error mapping, the merged profile service, API error messages, export text and date helpers, and profile changes.
- The test setup has no browser environment and this adds no packages, so hooks and components are checked in the running app, before and after. Signed-in screens need the owner to log in first.
- `CLAUDE.md` is updated wherever it describes something that moved. ESLint gets a `no-console` rule for `src/`, excluding the socket files and the logger, once the remaining calls outside them are replaced.

## Left to the builder

Exact file names inside each component folder, how the PNG drawing code is divided, and test structure, following the patterns already in `Trip/` and `ExpenseForm/`.
