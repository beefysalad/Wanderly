# R2 Images and Group Covers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Store uploaded images in Cloudflare R2 instead of Cloudinary, and let any group member give the group a cover photo that replaces its landscape.

**Architecture:** The browser shrinks a photo, our server re-encodes it with `sharp` and stores it in R2 through one small module. Covers have their own route that uploads and saves in one request. One shared helper deletes old files, and only when no row uses them.

**Tech Stack:** Next.js 16 App Router, React 19, Prisma 7, Zod 4, TanStack Query 5, Vitest 4, `sharp`, `aws4fetch`.

**Spec:** `docs/superpowers/specs/2026-12-25-r2-images-and-group-covers-design.md`

## Global Constraints

- Work on branch `feat/r2-images-group-covers`, from an up-to-date `dev`, in the main checkout. Stage files by name; never `design/`.
- No AI attribution in commits or the PR. Open the PR only when asked; never merge.
- Never run `prisma migrate`. Patrick runs `npm run db:migrate`. `npx prisma generate` is fine.
- Only `aws4fetch` and `sharp` are approved to install.
- Never print secrets. R2 keys are server-only.
- Read the matching guide in `node_modules/next/dist/docs/` before changing routes or `next.config.ts`.
- Repositories are the only files that call Prisma. Use `logger`, never `console`, in `src/`.
- Signed-in styles go in `shared/AppShell/styles/`, scoped to `.app`, phone first. No new inline styles beyond `cssVars`.
- Upload limit after shrinking: 4 MB. `Cache-Control: public, max-age=86400`.
- After each task: `npm run test`, `npx tsc --noEmit` and `npm run lint` pass.

## Review Focus

1. A phone photo with a rotation flag must not end up sideways (Task 2).
2. A transparent PNG QR code must get a white background, not black, or it can't be scanned (Task 2).
3. Saving someone else's image address as your own, then replacing it, must not delete their file (Task 3).
4. A cover changed by another member while the page is open must show and still move on scroll (Task 6).
5. Choosing the same file again after a failed upload must try again (Task 5).

---

### Task 1: Image address, storage module and settings

**Files:**
- Create: `src/lib/image-storage.ts`, `src/lib/image-storage.test.ts`
- Modify: `src/lib/utils/imageUrl.ts` + test, `src/lib/security-headers.ts` + test, `.env.example`, `.github/workflows/checks.yml`, `package.json`, `package-lock.json`

**Interfaces, produces:**
- `imageUrl.ts`: `imageBaseUrl(): string | null` (from `NEXT_PUBLIC_IMAGE_BASE_URL`, no trailing slash); `imageKeyFromUrl(url: string): string | null`; `smallCoverUrl(url: string): string`
- `image-storage.ts`: `putImage(key: string, body: Buffer, contentType: string): Promise<void>`; `deleteImage(key: string): Promise<void>`

- [ ] **Step 1:** `package-lock.json` already has 18 uncommitted deleted lines that aren't ours. Look at them and tell Patrick what they are. Then run `npm install aws4fetch sharp`.
- [ ] **Step 2: Failing tests for addresses**, with `NEXT_PUBLIC_IMAGE_BASE_URL=https://img.test`:

```ts
const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
expect(isAllowedImageUrl(`https://img.test/avatars/${id}.webp`)).toBe(true);
expect(isAllowedImageUrl(`http://img.test/avatars/${id}.webp`)).toBe(false);
expect(imageKeyFromUrl(`https://img.test/covers/${id}.webp`)).toBe(`covers/${id}.webp`);
for (const url of [
  `https://img.test/covers/${id}-small.webp`, // never stored, so never deletable
  `https://img.test/covers/${id}.webp?x=1`,
  `https://img.test/other/${id}.webp`,
  `https://res.cloudinary.com/covers/${id}.webp`,
  "",
]) expect(imageKeyFromUrl(url)).toBeNull();
expect(smallCoverUrl(`https://img.test/covers/${id}.webp`)).toBe(`https://img.test/covers/${id}-small.webp`);
```

- [ ] **Step 3:** Run them, see them fail, then implement. A key is exactly the base address plus `(avatars|covers)/<uuid>.webp` or `qr/<uuid>.jpg`. Cloudinary and Google stay allowed. Reword the schema's error to "Image URL isn't one we host".
- [ ] **Step 4: Failing storage tests**, with `fetch` mocked. `putImage` sends a signed `PUT` to `https://<account>.r2.cloudflarestorage.com/<bucket>/<key>` with the content type and cache header. Both functions throw on a non-2xx answer. `deleteImage` treats 404 as done. A missing variable throws `R2 is not configured`.
- [ ] **Step 5:** Implement with `AwsClient` (`service: "s3"`, `region: "auto"`), created on first use.
- [ ] **Step 6:** Test, then add the image address to CSP `img-src` and `connect-src`, leaving it out when the variable is unset. Keep Cloudinary in `img-src`.
- [ ] **Step 7:** Add the five variables from the spec to `.env.example`, with a line on what each is. Add placeholders to CI where the build needs them.
- [ ] **Step 8:** Run the checks. Commit `feat: add R2 image storage`.

### Task 2: Check, resize and store uploads

**Files:**
- Create: `src/lib/image-processing.ts` + test, `src/lib/store-image.ts` + test
- Modify: `src/app/api/upload/image/{route,services,schemas}.ts` + `services.test.ts`
- Delete: `src/app/api/upload/image/cloudinary.ts`

**Interfaces:**
- Consumes: `putImage`, `deleteImage`, `imageBaseUrl`
- Produces: `processImage(input: Buffer, kind: ImageKind): Promise<{ body: Buffer; suffix: string; contentType: string }[]>`; `type ImageKind = "avatar" | "qr" | "cover"`; `storeImage(file: File, kind: ImageKind): Promise<string>` (the large image's address); `MAX_IMAGE_BYTES = 4 * 1024 * 1024`

- [ ] **Step 1: Failing processing tests**, with images generated by `sharp` in the test:

| Input | Expected |
|---|---|
| 1000×600 JPEG, avatar | one 512×512 WebP |
| 3000×2000 JPEG, cover | 1600×1067 WebP and a 640-wide WebP with suffix `-small` |
| 400×300, cover | not enlarged |
| 2000×2000 PNG, QR | 1200×1200 JPEG |
| transparent PNG, QR | corner pixel is white |
| 600×400 with EXIF orientation 6, cover | 400×600, and no EXIF in the output |
| text bytes, SVG, GIF, over 50 million pixels | `ValidationError("That file isn't a photo we can use. Try a JPG, PNG or WebP.")` |

- [ ] **Step 2:** Implement. Check `metadata().format` is `jpeg`, `png` or `webp` first; use `limitInputPixels: 50_000_000`. WebP quality 80. QR as JPEG quality 92, 4:4:4 colour, flattened on white.
- [ ] **Step 3: Failing `storeImage` tests:** over 4 MB throws `ValidationError("Photos must be smaller than 4MB")`; a cover puts both sizes under one random UUID; if the second put fails, the first file is deleted and the error is thrown.
- [ ] **Step 4:** Implement `storeImage`.
- [ ] **Step 5:** Move the upload route onto it. Keep the `folder` field and its two names, so tabs open during the release keep working, and map `users/avatars` to `avatar` and `expenses/qr-codes` to `qr`. The response is `{ url }`; first check nothing reads `publicId`.
- [ ] **Step 6:** Run the checks. Commit `feat: store uploads in R2`.

### Task 3: Delete files nobody uses

**Files:**
- Create: `src/app/api/upload/image/{unused.ts,repository.ts}`, `unused.test.ts`
- Modify, each with its test: `profile/services.ts`, `trips/[tripId]/expenses/{services,repository}.ts`, `groups/[groupId]/trips/{services,repository}.ts`, `groups/{services,repository}.ts`, `admin/users/{services,repository}.ts` (all under `src/app/api/`)
- Modify: `prisma/schema.prisma`; create `prisma/migrations/20261225120000_group_cover_image/migration.sql`

**Interfaces, produces:**
- `deleteUnusedImages(urls: (string | null | undefined)[]): Promise<void>`, which never throws
- `isImageInUse(url: string): Promise<boolean>`, true if any `User.imageUrl`, `Expense.qrImage` or `Group.coverImage` equals it
- `listGroupImages(groupIds: string[]): Promise<string[]>` (covers and QR images); `listTripImages(tripId: string): Promise<string[]>`
- `Group.coverImage String?`

- [ ] **Step 1:** Add the column. The migration is `ALTER TABLE "Group" ADD COLUMN "coverImage" TEXT;`. Run `npx prisma generate`. Ask Patrick to run `npm run db:migrate`; the unit tests don't need it.
- [ ] **Step 2: Failing tests:** an unused avatar is deleted; an image still in use is kept; deleting a cover also deletes `-small`; Google, Cloudinary and `-small` addresses are ignored; a storage or database error is logged and not thrown; repeats are handled once.
- [ ] **Step 3:** Implement.
- [ ] **Step 4: Failing service tests, then wire each one up.** Addresses are read before the database change and passed to `deleteUnusedImages` after it succeeds. When the change fails, nothing is deleted.

| Action | Passed on |
|---|---|
| Profile photo changed or removed | the old `imageUrl`, read before the sync |
| Expense edited with a different `qrImage` | the old `qrImage`; nothing when the field is absent or the same |
| Expense deleted | its `qrImage` |
| Trip deleted | `listTripImages` |
| Group deleted | `listGroupImages` |
| Account deleted by an admin | the user's `imageUrl` and `listGroupImages(groupIdsToDelete)` |

- [ ] **Step 5:** Run the checks. Commit `feat: delete images nothing uses any more`.

### Task 4: Cover API

**Files:**
- Create: `src/app/api/groups/[groupId]/cover/route.ts`
- Modify: `src/app/api/groups/{services,repository,transformers}.ts` + tests, `src/shared/types/index.ts`, `src/hooks/useGroups.ts`

**Interfaces, produces:**
- `setGroupCoverService(token: DecodedIdToken, groupId: string, file: File)` and `removeGroupCoverService(token: DecodedIdToken, groupId: string)`, both returning the group with its details
- `Group.coverImage?: string`
- `useSetGroupCover()`, taking `{ groupId: string; file: File }`; `useRemoveGroupCover()`, taking `groupId`. Both invalidate `groups.all` and `groups.detail(groupId)`

- [ ] **Step 1: Failing service tests:** an ordinary member can set and remove a cover; a non-member gets `ForbiddenError` and a missing group `NotFoundError`, both before anything is stored; the demo group gets `ForbiddenError`; the old cover goes to `deleteUnusedImages`; `group:updated` is published; if the database update fails, the new file is cleaned up and the error is thrown. Both transformers return `coverImage`, `undefined` when null.
- [ ] **Step 2:** Implement the services. `PATCH /groups/[groupId]` must keep ignoring `coverImage`; add a test for that.
- [ ] **Step 3:** Add the route: `PUT` with a multipart `file`, and `DELETE`, both `withAuth(withRateLimit("upload", …, { key: uid }))`. Share the upload route's content-length check instead of copying it.
- [ ] **Step 4:** Add the hooks, sending `FormData` as `useImageUpload` does.
- [ ] **Step 5:** Run the checks. Commit `feat: add the group cover API`.

### Task 5: Shrink photos in the browser

**Files:**
- Create: `src/lib/utils/shrinkImage.ts` + test
- Modify: `src/hooks/useImageUpload.ts` + test, `useGroups.ts`, `src/lib/utils/downloadImage.ts`, `ExpenseDetail/components/PayWith.tsx`

**Interfaces, produces:** `fitWithin(width: number, height: number, max: number): { width: number; height: number }`; `shrinkImage(file: File): Promise<File>`

- [ ] **Step 1: Failing tests:** `fitWithin(4000, 3000, 2000)` is `2000×1500`; `fitWithin(800, 600, 2000)` is unchanged; `fitWithin(10, 9000, 2000)` keeps a width of at least 1. `imageFileProblem` accepts a 12 MB photo, and refuses over 25 MB with "Photos must be smaller than 25MB".
- [ ] **Step 2:** Implement `shrinkImage`: `createImageBitmap(file, { imageOrientation: "from-image" })`, a white-filled canvas, JPEG quality 0.9, 2000 px at most. Return the original when it is already within 2000 px and 4 MB. When the browser can't open it, throw an `Error` with Task 2's "That file isn't a photo…" message, and make sure the form shows that text.
- [ ] **Step 3:** Use it in `useImageUpload` and `useSetGroupCover`. Clear the file input's value after each pick, so the same file can be chosen again.
- [ ] **Step 4:** `downloadImage` fetches with `cache: "no-store"`. The QR file name takes its extension from the blob's type.
- [ ] **Step 5:** Run the checks. Commit `feat: shrink photos before uploading`.

### Task 6: Show the cover

**Files:**
- Create: `src/app/components/shared/Kit/art/GroupPicture.tsx`
- Modify: `Kit/{Hero,heroMotion}`, `Cards/{GroupCard,TripRow,TripTicket}.tsx`, `AppShell/Sidebar.tsx`, `AppShell/styles/pictures.css` (under `shared/`), `Group/GroupTop.tsx`, `Dashboard/NextTripHero.tsx`, `Trip/components/TripHero.tsx` (under `pages/`)

**Interfaces, produces:**
- `GroupPicture({ group }: { group: Pick<Group, "colorScheme" | "coverImage"> })`, the small photo or `VibePicture`
- `CoverScene({ scheme, cover }: { scheme?: string | null; cover?: string | null })`, the large photo as one `data-layer`, or `VibeScene`
- `Hero` gains `cover?: string | null`

- [ ] **Step 1:** Build both. The photo is a plain `<img alt=''>` filling `.pic` with `object-fit: cover`. On error it shows the landscape, and a new address gets a fresh try.
- [ ] **Step 2:** `useHeroMotion(ref, cover)` must collect its layers again when the cover changes. It reads them only once today, so a live change would stop moving.
- [ ] **Step 3:** Swap in `GroupPicture` for the three cards and the sidebar, and pass `cover` to the three heroes. Leave the vibe picker, empty cards, what's new and invite card alone.
- [ ] **Step 4:** In the browser at 390 px and 1280 px, with a bright, a dark and a very tall photo: text stays readable, page transitions carry the photo, a broken address shows the landscape, reduced motion stays still.
- [ ] **Step 5:** Run the checks. Commit `feat: show group cover photos`.

### Task 7: Add, change and remove a cover

**Files:**
- Create: `src/app/components/pages/Group/CoverSheet.tsx`, `src/app/components/pages/Group/useCoverSheet.ts`, `src/app/components/shared/Kit/CoverField.tsx`
- Modify: `Group/{GroupSheets.tsx,useGroupActions.ts}`, `CreateGroup/index.tsx`, `AppShell/styles/sheets.css`

- [ ] **Step 1:** Add `"cover"` to `GroupModal`. The menu's first item, for every member, is "Add a cover photo", or "Change cover photo" when there is one. Guests have no menu.
- [ ] **Step 2:** The sheet shows the current or chosen photo with the group's name over it, then "Choose a photo", "Use this photo" ("Saving…" while busy) and, when a cover exists, "Remove photo". Removing asks first with `ConfirmSheet`: "Remove the cover photo?", "The group goes back to its landscape." Errors use `FieldError` and keep the chosen photo.
- [ ] **Step 3:** Create group: an optional `CoverField` under the vibe picker, and the preview shows the photo. After the group is created, upload the photo, then open the group. If the upload fails, open the group anyway and toast "Your group is ready, but the photo didn't upload. You can add it from the group's menu." The button stays disabled throughout. Move the submit logic into `CreateGroup/useCreateGroupForm.ts`.
- [ ] **Step 4:** Release preview addresses (`URL.revokeObjectURL`) when the photo changes or the sheet closes.
- [ ] **Step 5:** Run the checks. Commit `feat: let members set a group cover`.

### Task 8: Move script, admin page and docs

**Files:**
- Create: `scripts/move-images-to-r2.ts`, `src/app/api/upload/image/moveService.ts` + test
- Delete: `src/app/api/admin/db/cloudinary.ts`
- Modify: `admin/db/services.ts` + test, `admin/database/{page.tsx,useDbStats.ts}`, `admin/page.tsx`, `Legal/PrivacyPolicy.tsx`, `UserAvatar.tsx` (comment), `README.md`, `CLAUDE.md`, the spec

**Interfaces, produces:** `moveImages(options: { apply: boolean }): Promise<{ found: number; moved: number; failed: number }>`

- [ ] **Step 1: Failing move tests:** without `apply` nothing is written; only `res.cloudinary.com` addresses are touched; a profile photo updates Firebase first and then the row; a row whose address changed meanwhile is left alone; one failed download is counted and the rest continue; a second run finds only what is left; the copy is fetched from its public address before the row changes.
- [ ] **Step 2:** Implement, reusing `storeImage`. The script prints the database host and bucket name, never keys, and needs `--apply` to write.
- [ ] **Step 3:** Remove the Cloudinary usage panel and its service code. Link to `https://dash.cloudflare.com/?to=/:account/r2/overview` as "See image storage on Cloudflare".
- [ ] **Step 4:** Privacy policy, dated the day of the change. Cloudflare stores uploaded images, and Cloudinary holds older ones until they are moved. Group covers can be seen by members and anyone with the code. Location data is removed from photos. Replaced and deleted images are removed, though copies can stay cached for up to a day; photos uploaded but never saved may remain, and can be deleted on request.
- [ ] **Step 5:** Update README and CLAUDE.md (settings, `image-storage.ts`, the "collect before, delete after" rule, `GroupPicture`).
- [ ] **Step 6:** Run the checks. Commit `feat: move Cloudinary images to R2`.

### Task 9: Try it for real

Needs the migration run locally, the dev R2 key in `.env`, and the CORS rule on the dev bucket. Patrick does these from written steps.

- [ ] **Step 1:** Phone and laptop widths: add, change and remove a cover; create a group with one. A second member and a guest see the change live. Upload a profile photo and a QR code, and download the QR code.
- [ ] **Step 2:** In the dev bucket, the old file is gone after a replace, and both cover sizes are gone after a delete.
- [ ] **Step 3:** Patrick scans a saved QR code with a banking app.
- [ ] **Step 4:** Run the move script locally as a report, then with `--apply`, against the four local Cloudinary photos. The local app shares Firebase with whatever `.env` points at: if that is the live project, only do the report.
- [ ] **Step 5:** Run `npm run build:ci`. Remove all test data and files.

## Release order

1. Patrick adds the production R2 settings in Vercel and the CORS rule on `wanderly-images`. Preview deployments that share the production database use the production bucket.
2. Merge and release. The build applies the migration.
3. Run the move script against production as a report, then with `--apply`.
4. **Second PR**, once the report shows none left: remove the `cloudinary` package, its variables, its allowed host and CSP entry, its privacy line, and the move script.
