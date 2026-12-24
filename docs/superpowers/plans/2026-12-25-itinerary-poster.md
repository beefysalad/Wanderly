# Itinerary Poster Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the saved itinerary image with a readable, on-brand poster that phones can share directly.

**Architecture:** Pure content (`content.ts`), then pure layout into drawing instructions per page (`posterLayout.ts`), then a thin canvas painter (`draw.ts`). A hook owns making, previewing, sharing and downloading. It lives in `pages/Trip/poster/`, beside the trip helpers and artwork it uses, rather than `src/lib/export/`, so `lib` doesn't import from `app`.

**Tech Stack:** Canvas 2D, React, Vitest. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-25-itinerary-poster-design.md`

## Global Constraints

- 1080px wide, 1x, at most 5,000px tall per image; smallest text 40px.
- Titles wrap to 3 lines, details to 4, the trip's name to 2.
- No new packages, routes or migrations. The .ics export behaves as before.
- Cover or font problems never stop the image.

## Review Focus

- A long unbroken word (a link in the notes) wraps instead of running off the image: `wrapText` test.
- A plan outside the trip's dates keeps its day, in date order: `content` test.
- A day too long for one image splits between plans and loses none: `layout` test.
- A trip across two months names the month beside each day: `content` test.
- Closing the preview while the image is being drawn doesn't reopen it: guarded by a request number in the hook, checked by hand.

### Task 1: Content

**Files:** Create `src/app/components/pages/Trip/poster/content.ts`, test beside it.

**Interfaces:** Produces `posterContent(trip: Trip, groupName: string, today: Date): PosterContent`, with `PosterContent = { name; when; groupName; days: PosterDay[] }`, `PosterDay = { day: string; weekday: string; month?: string; plans: PosterPlan[] }`, `PosterPlan = { time; title; detail }`.

- [ ] Tests: every field, no fields, pickup time only, free day, outside dates, two months. Run, see them fail, implement, run, see them pass.

### Task 2: Wrapping and layout

**Files:** Rewrite `src/lib/export/canvasText.ts` to one pure `wrapText(measure, text, maxWidth, maxLines?)`; create `poster/posterLayout.ts`; tests beside each.

**Interfaces:** Produces `layoutPoster(content, measure: (text, font: Font) => number, maxHeight?): PosterPage[]`, with `PosterPage = { height; cover: boolean; texts: PlacedText[]; rules: number[]; footerY }`.

- [ ] Tests: one page for a short trip, nothing overlaps, page breaks between days, very long day keeps every plan, page numbers only when there are several. Red, implement, green.

### Task 3: Drawing, saving and sharing

**Files:** Create `poster/draw.ts`, `poster/artwork.ts`, `poster/makePoster.ts`, `poster/useItineraryImage.ts`, `poster/ItineraryImageSheet.tsx`. Modify `useTripActions.ts` (calendar only), `TripSheets.tsx`, `Trip/index.tsx`, `styles/sheets.css`, `CLAUDE.md`. Delete `exportSchedulePng.ts`, `drawTrip.ts`, `drawActivities.ts`, `pngLayout.ts`, `scheduleDays.ts` and its test.

- [ ] Implement, then lint, typecheck, tests, build.
- [ ] Render real output: sample trip, long name, 14 days, with a cover and without.
- [ ] Try reading a real stored image from the browser's side (CORS).
