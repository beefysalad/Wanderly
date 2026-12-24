# Images on Cloudflare R2, and group cover photos

Status: waiting for approval. Nothing is built yet.

## Why

- Groups should be able to use their own photo instead of the vibe landscape.
- Uploads move from Cloudinary to Cloudflare R2, in the account that now also runs the domain's DNS.
- Today a replaced or deleted image is never removed. That should stop.

## Goals

- Profile photos, payment QR codes and group covers are stored in R2 and served from `https://img.wanderly.quest`.
- A group can add, change and remove a cover photo.
- Existing Cloudinary images keep working throughout, and are copied over before Cloudinary is switched off.

## Not included

- Covers for single trips, cropping or repositioning, photo albums.
- Private image links. As today, anyone with an image's direct link can open it; links are random and can't be guessed.
- Cleaning up photos that were uploaded in a form that was never saved. They stay in storage unused.
- Emails through Resend. That is the next, separate design.

## Approaches

How the photo gets to storage:

1. **Through our server (chosen).** The server checks that the file is a real image, removes hidden data such as GPS location, resizes it and saves it. The limit is Vercel's 4.5 MB request size, so the browser shrinks photos first.
2. **Straight from the browser to R2 with a temporary link.** Allows bigger files, but nothing checks or cleans them before they are public, unless a second step is added.
3. **Stay on Cloudinary and only add covers.** Least work, but doesn't do what was asked.

Where images are served from: a Cloudflare address on our own domain, chosen by Patrick. The bucket's `r2.dev` address is rate-limited and meant for development, so only the dev bucket uses it.

## Decided by Patrick

- The cover photo **replaces the art** everywhere the group's landscape shows. Without a photo, the landscape stays. Removing the photo brings it back. The vibe still sets the label and calendar colour.
- Images are served from `img.wanderly.quest`.

## My calls, to check

- **Any member can change the cover.** Name and vibe stay with the owner and admins. Guests and the demo group's visitors can only see it.
- **The admin page loses its Cloudinary usage panel** and links to Cloudflare's R2 page instead. Showing usage ourselves would need a stronger API key or listing every file.
- **Full image addresses are stored**, as now, because Firebase also needs the full address of a profile photo. An address change later would need a one-off script.
- **A deleted photo can stay in caches for up to a day.**

## What people see

- **Group page menu:** "Add a cover photo" (or "Change cover photo") for every member, above the existing items.
- **Cover sheet:** pick a photo, see it with the group's name over it, then "Use this photo". If there is one already, "Remove photo" brings the landscape back. Errors show in the sheet and keep the chosen photo.
- **Create group:** an optional "Add a cover photo" under the vibe picker, shown in the preview. The group is created first and the photo uploaded after. If the upload fails, the group still exists and a toast says the photo can be added from the group's page.
- **Where the photo shows:** group cards, the group page's hero, trip cards, rows and heroes in that group, the next-trip hero and the sidebar thumbnail. Other uses of the landscapes don't change (vibe picker, empty cards, what's new, invite card).
- The existing dark shade over the picture keeps white text readable; check it with a very bright photo. The hero moves the photo as one layer, with the same still state for reduced motion.
- If a photo fails to load, the landscape shows.

Look: the approved mockup, "Photo replaces the art".

## How it works

### Storage

- A new `src/lib/image-storage.ts` is the only file that talks to R2: `putImage`, `deleteImage`. It signs requests with `aws4fetch` (small; the AWS SDK is far larger than two calls need).
- Buckets: `wanderly-images` for production, `wanderly-image-dev` for everything else.
- File names: `avatars/<random>.webp`, `qr/<random>.jpg`, `covers/<random>.webp` and `covers/<random>-small.webp`. Random names are never reused.
- Files are saved with `Cache-Control: public, max-age=86400`.

### Checking and resizing

- Browser: `useImageUpload` shrinks a photo to at most 2000 px on its long side before sending. Limit after shrinking: 4 MB.
- Server: `sharp` opens the file, which proves it is an image. JPEG, PNG and WebP only, with a pixel limit against decompression bombs. It applies the photo's rotation, then saves without metadata.

| Kind | Saved as |
|---|---|
| Profile photo | 512 px square WebP |
| QR code | up to 1200 px JPEG, high quality, so banking apps can open it |
| Cover | up to 1600 px wide WebP, plus 640 px for cards and the sidebar |

A test must decode a QR code after saving, or a real one must be scanned from a phone before release.

### Data and API

- `Group.coverImage String?`, holding the large image's address. One additive migration.
- `PUT /api/groups/[groupId]/cover` takes the photo, stores it, saves its address and returns the group. `DELETE` on the same address removes it. Both need a signed-in member and use the `upload` rate limit. There is no saved-but-unused cover, because both steps are one request.
- `coverImage` is added to the group transformers and `Group` type, so lists, group pages and guest views all get it.
- Both publish the existing `group:updated` live event, so other members see the change.
- `/api/upload/image` stays for profile photos and QR codes.
- `isAllowedImageUrl` accepts the configured image address, Cloudinary (until the move is finished) and Google profile photos.

### Deleting

- After a photo is replaced or removed, or its expense, trip, group or account is deleted, the old file is deleted.
- Addresses are collected before the database delete and files removed after it succeeds. A failed file delete is logged and never fails the request.
- **Safety rule:** a file is deleted only if it is at our image address and no user, expense or group still uses it. Profile and expense requests accept an address from the browser, so without this someone could save another person's image as their own and then replace it to delete the original.

### Settings

| Variable | Secret | Laptop | Production |
|---|---|---|---|
| `NEXT_PUBLIC_IMAGE_BASE_URL` | no | the dev bucket's `r2.dev` address | `https://img.wanderly.quest` |
| `R2_BUCKET` | no | `wanderly-image-dev` | `wanderly-images` |
| `R2_ACCOUNT_ID` | no, but server-only | same | same |
| `R2_ACCESS_KEY_ID` | yes | dev key | production key |
| `R2_SECRET_ACCESS_KEY` | yes | dev key | production key |

- Each key is "Object Read & Write" for one bucket only. Patrick creates them and puts them in `.env` and Vercel.
- Vercel previews use the dev values. If previews share the production database, they must use the production bucket instead; check before release.
- Both buckets need a CORS rule allowing `GET` from the site and `http://localhost:3000`, because "Save QR code" fetches the image. That request must skip the browser's cached copy, which has no CORS headers.
- `security-headers.ts` allows the image address in `img-src` and `connect-src`.

## Moving the existing images

1. Release with both R2 and Cloudinary addresses accepted. New uploads go to R2.
2. Patrick runs `scripts/move-images-to-r2.ts`. It only reports by default and needs `--apply` to change anything. It copies each Cloudinary image in `User.imageUrl` and `Expense.qrImage`, checks the copy opens, then updates the address. It can be run again safely.
3. For profile photos it also updates the photo in **Firebase**. Otherwise the next sign-in sync would bring the Cloudinary address back.
4. When the report shows none left, a second small PR removes the Cloudinary package, variables and allowed host. Patrick closes the Cloudinary account a couple of weeks later.

Undo: until step 4, the Cloudinary originals are untouched.

## Also updated in the same PR

- Privacy policy and its date: Cloudflare stores images, covers are visible to the group and its guests, location data is removed, replaced and deleted images are removed. Cloudinary stays listed until the second PR.
- `.env.example`, `CLAUDE.md`, README, CI placeholders.

## Checks

- Unit tests: who can change a cover, the safety rule for deletes, address checks, bad and oversized files, metadata removed, a failed R2 delete not failing the request, the move script's report and re-run.
- In the browser, phone and laptop: add, change and remove a cover; bright and dark photos; create a group with one; a second member and a guest seeing the change; save a QR code; reduced motion.

## Needs Patrick

- Approve this design.
- Approve installing `aws4fetch` and `sharp`.
- Run the migration locally (`npm run db:migrate`); the production build applies it on release.
- Create the two R2 keys and the CORS rules, with steps provided at that point.
