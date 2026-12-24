# Public pages redesign (phase 1)

Status: approved prototype, built on `feat/public-pages-redesign`.

## Goal

Replace the look of every page a visitor sees before signing in (landing, how it works, features, about, FAQ, reviews, how to, login, register) with the approved prototype, one to one, keeping the navy, amber and orange palette and designing for phones first. Swap in the Sunbird logo everywhere. The signed-in app keeps its current design until a later phase.

## Approach

- The prototype's CSS is ported as plain stylesheets scoped to `.site`, instead of being rewritten as Tailwind classes. Rewriting would have invited small differences, and the design leans on selectors Tailwind expresses poorly.
- The prototype's scroll engine is ported as small typed painters instead of framer-motion hooks: one loop, no React renders while scrolling, no new dependency.
- Header and footer live in a route-group layout so they persist between pages. Login and register share one screen so they can slide past each other.

## Where the app differs from the prototype, on purpose

- Reviews, the review form, sign-up count, login, register, Google sign-in and password reset are real. The promise meter shows the true share of 1,000 sign-ups.
- Typing a code on the ticket offers a link to that trip's guest view. "Join with a code" links go to `/guest/join`.
- Login keeps "Forgot?" and the show-password button; register keeps the terms line.
- Opening login covers the screen in amber first, then opens the form, because they are separate URLs.

## Not included

Signed-in screens, the guest join page and invite pages (they only get the new logo).
