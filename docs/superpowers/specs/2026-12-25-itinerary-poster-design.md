# Itinerary poster: a better "Save itinerary as an image"

Status: approved. Mockup (option A): https://claude.ai/artifact/GaspU3wS3Ydpz1bACXn18T (private)

## Why

The saved image is meant for the group chat, but today's is hard to read and partly broken: the dates print over the trip's name, places and pickup/drop-off points are left out, free days are skipped, and details are 15px on a 1080px image (about 5px on a phone). It also looks nothing like the app.

## Goals

- One tall poster with the whole plan, readable in a chat without zooming.
- It looks like Wanderly: the group's cover or landscape, the app's fonts and colours.
- On a phone it can go straight to another app or the photo library.

## Not included

- The one-screen and day-card versions (B and C), and any choice of style.
- Changes to the calendar (.ics) export.
- An export for guests, who don't have one today.
- Expenses, budgets or members' names on the image.
- New packages, API routes or database changes.

## Approaches

1. **Draw it on a canvas in the browser (picked).** It is how the export works now, needs no package, and gives exact control over text wrapping and page breaks. The cost is laying text out by hand.
2. **Turn a hidden web page into an image with a library.** Easier to style, but a new dependency, and fonts and images often go missing in Safari, which matters most here.
3. **Make it on the server with `next/og`.** Consistent on every device, but needs a new protected route, and supports only part of CSS.

## The poster

1080px wide, as tall as it needs to be, exported at 1x whatever the screen.

- **Top:** the group's cover photo, or its landscape when there is none, darkened towards the bottom. Over it: the trip's name (up to two lines, shrinking to fit), dates and place.
- **One block per day,** first to last: a large amber date with the weekday, then that day's plans in time order, untimed ones last.
- **Each plan:** time or "Any time", title, then one detail text made from its place, route, transport, pickup time and notes. Empty parts are left out. Titles wrap to 3 lines and details to 4.
- **Free days** say "Free day".
- **Plans outside the trip's dates** still get their day, so nothing is silently dropped.
- **Bottom:** the Wanderly logo and the group's name. With several images, also "1 of 2".
- **Smallest text is 40px,** about 13px on a phone.
- Ticks for finished plans are left out: this is the plan, not the progress.

**Long trips:** an image stops at about 5,000px tall and continues in another, breaking between days. Only a day too long for one image breaks between its plans. Later images get a short header with the trip's name instead of the picture.

## Saving and sharing

- **Phones:** the menu item opens a `BottomSheet` with a preview and a "Share" button, which opens the phone's share menu with the image(s). The extra tap is needed because phones only allow sharing straight after a tap, and drawing the image can take too long. If sharing files isn't supported, the button says "Download".
- **Laptops:** the file downloads straight away, as now.
- Closing the share menu is not an error and shows nothing.

## When something goes wrong

- **The cover can't be loaded or drawn:** use the landscape. The image must still come out.
- **The app's fonts don't load:** use the system font.
- **Drawing fails:** the existing error toast.

Cover photos live on another address, so the image host must allow the site to read them (a CORS rule on the R2 bucket, already called for in the group covers spec). The request skips the browser's cached copy, as "Save QR code" does. Check this against a real cover during the build. If the rule is missing, posters use the landscape until it is added.

## Code

In `src/app/components/pages/Trip/poster/`, beside the trip helpers and artwork it uses. It replaces the PNG files in `src/lib/export/`:

- **Poster content:** a pure function from trip, group and activities to days and lines of text. Reuses `tripDays`, `activitiesOn` and `formatTime12Hour`.
- **Layout and page breaks:** pure, given a way to measure text, so it can be tested without a browser. Drawing uses the same measurements, which removes the cause of today's overlap: heights are worked out separately from drawing.
- **Drawing:** the only part that touches the canvas. The landscape comes from the existing `VibePicture` artwork, not a second copy.
- `useTripActions` passes the group along. Preview and sharing go in their own hook and sheet, since that hook already covers a lot.

`canvasText.ts` and `download.ts` stay in `src/lib/export/`.

## Checks

- Unit tests: a day's text with every field, with none and with only some; free days; plans outside the dates; order; page breaks, including one very long day.
- By eye, on real output: a sample trip, a long name, a 14-day trip, a group with a cover and one without.
- Sharing on a real iPhone and Android phone needs the developer's own devices.
