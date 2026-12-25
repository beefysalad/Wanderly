# Trip stages: who's in, ideas, lock-in, today and recap

Issue #278, with #240. Status: written on the user's behalf and revised after Codex's review (see the end). Calls marked **(my call)** were not confirmed by the user.
Mockup: https://claude.ai/artifact/U2HQr3wiP18CsHTYmgERUX (private to the user).

## Why

Trips and groups look and feel the same, and a trip page is the same before, during and after the trip. A group is the people you come back to; a trip is a story with stages, and its page should lead with what matters at that point.

## Goals

- The trip page changes by stage: Deciding, Locked in, Happening now, Wrapped. Cancelled is separate.
- A trip has its own people, picture and ideas.
- A trip can exist before its dates are agreed.
- The pill never contradicts the dates.

## Before the stages: remove the budget

The issue now starts with this, as its own PR. The Budget tab, pages, API, hook, query keys, live events, admin count, copy and styles go. The `Budget` table and its rows stay. Old `?tab=budget` links open the default tab. The stages are built on top of it.

## Not included

- Dropping the `Budget` table.

- Voting on dates, editing an idea's text, comments, the Strava-style overlay, trip currency, unequal splits.
- The other fixes from the earlier list (#176, #177, #179, #181, #182, #185, #186, #188 to #192, #239).
- Fixing how dates west of UTC show a day early. The whole app reads stored UTC midnights as local days; stages use the same helpers so they agree with the rest.

## Must not happen

- Existing trips lose data, or existing expenses change who owes what.
- Guests get a write, or any new response carries an email or payment details.
- Someone is charged by default for a trip they said they can't make.

## Approaches

1. **Store what people decide, work out the rest from dates (picked).** Keep the `TripStatus` enum: `planning` is Deciding, `finalized` is Locked in, `cancelled` stays. Happening now and Wrapped are computed. No values are renamed, so the running app keeps working while a deploy migrates.
2. **A new stage column or renamed enum.** Clearer names in the database, but a riskier deploy and a scheduled job to move trips on.
3. **Separate `lockedAt` and `cancelledAt` fields.** Flexible, but two sources of truth beside the old column.

## Stages

Checked in this order: cancelled; no dates means Deciding; ended means Wrapped; started means Happening now; `finalized` (or old `ongoing`) means Locked in; otherwise Deciding. A trip nobody locked in still becomes Happening now.

- Any member can lock in, reopen, cancel or bring back a trip. Bringing back returns it to Deciding.
- **Locking in needs dates (my call, differs from the issue's "never blocks").** This is the one hard rule; the rest of the checklist only warns. Countdown, today and recap mean nothing without dates.
- Locking in notifies everyone else, naming who did it. Two people locking at once send one notice. Like every notice in the app it is best effort: if it fails, the trip is still locked and nothing is retried.
- The status picker leaves the trip forms, and the pill is no longer a button. Actions live in the trip menu and on the page.
- Migration turns `ongoing` into `finalized`. The API still accepts `ongoing` from an old open tab and stores `finalized`.

## Optional dates (my call, recommended to the user)

- A trip has both dates or neither. The form offers "Pick dates" and "Not sure yet".
- Without dates: Day, Timeline and Calendar tabs, activity adding, the itinerary image and the calendar export are not offered. Expenses, answers and ideas work.
- Dates can't be cleared while the trip has activities or is locked in. They can always be changed.
- Date changes, stage changes, adding or moving activities and planning ideas take turns on the trip's row, so two people can't leave a locked trip without dates or a plan without a day. The database also refuses one date without the other, and a locked trip without dates.
- Undated trips are listed under "No dates yet" on Home and Trips, and never on the home calendar.

## Who's in

- Each member answers Going, Maybe or Can't. They can change it until the trip ends, including during it, but not while it is cancelled.
- After lock-in, joining or dropping out notifies the group (`trip_updated`). Before that it only refreshes screens.
- Nobody is answered for, not even the creator.
- **The people on a trip** (avatars, recap count, expense default) are those going; if nobody is, everyone who hasn't said Can't. If everyone said Can't, that is nobody.
- New expenses start split between those people. Every member can still be picked. If that is nobody, nothing is preselected and the split has to be chosen. Existing expenses are untouched.
- **Leaving a group or deleting an account** removes that person's answers and votes on that group's trips (for an account, all trips) that are undated or haven't started, since they are no longer deciding. On trips that have started (counted from when the first day begins anywhere, 14 hours before the stored date) they stay, with the name kept, so the recap doesn't lose someone who went.
- If nobody answered at all, the recap counts the current members, so that number can change when members do. Old trips have no answers to go by.

## Pictures

A trip shows its own cover photo, set by any member like a group's. Without one it gets a landscape picked from its id, never the group's own. It does not borrow the group's photo.

## Ideas and votes

- Any member adds an idea (1 to 80 characters), which starts with their vote. One vote each, can be taken back. Most votes first, then oldest.
- "Put it on a day" makes a normal activity on a trip day, with the usual new-activity notice. An idea can only be planned once; deleting that activity opens it again.
- The person who added an idea, or the group owner, can delete it. Deleting it leaves its activity alone.
- No notification for ideas or votes, in the spirit of #239. No new ideas or votes once a trip is cancelled or over.

## The page

A first tab is added before the current ones. It is called Overview, Today or Recap depending on the stage, and opens by default. Links with `?tab=` keep working.

- **Deciding:** "Are you going?" with who said what; "What should we do?" with ideas; the "Ready to lock it in?" checklist: dates, place, answers, days with plans.
- **Locked in:** countdown and people in the hero; how many are going and days with plans; the plan day by day; ideas still open, with room to add one; who's in, with your own answer; "Open it up again". The Day tab folds into this one, and `?tab=daily` opens it.
- **Happening now:** a lower hero saying "Day 2 of 5, Friday"; now and next with Directions and Mark done; spent today; quick add expense; all of today; who's in, with your own answer.
- **Wrapped:** the recap card in place of the hero; who paid; most voted idea; payments left. Other tabs keep the hero.
- **Cancelled:** says so, offers "Bring it back", and still shows the other tabs.

**Now and next:** now is a timed, unticked plan that has started and not ended. Without an end time it lasts until the next timed plan starts, two hours at most. Next is the first unticked timed plan still to start. The page follows the clock, so it moves on by itself, including at midnight.

**Quick add:** amount and what for. The person adding paid, dated today, category "other", split between the people on the trip, with a link to the full form. When nobody is preselected, the button opens the full form instead.

**Recap:** days, people, total spent and the average per person, labelled as an average because shares can differ, and left out when nobody counts as having gone. "Who paid" adds up expenses by payer, including guests and former members (shown as "Former member" when no name is available, never an email). "Payments left" counts unpaid shares.

**Sharing the recap:** a sheet previews a 1080 by 1350 image: picture, trip, group, dates, days, number of people, and money with a switch, on at first, to leave it out. No member names on the image **(my call)**, because it may leave the group.

## Guests

They see stages, answers by name, ideas with vote counts, today and the recap, all read-only. Answers and ideas carry names and ids only.

The existing guest group and expense responses already include member emails and payment details. That is older than this work, the pages depend on it, and fixing it properly is its own change, so it is reported to the user and not touched here. Nothing here may display them to a guest.

## Data

`Trip.startDate` and `endDate` become nullable, and `Trip.coverImage` is added. New: `TripAnswer`, `TripIdea`, `TripIdeaVote`. Lock notices reuse the unused `trip_updated` type, so no enum changes. Links to a user are nullable and `SetNull`, with the name copied where it shows.

The migration runs before the new version goes live and doesn't affect the old one, which still reads every row. Once an undated trip exists, the old version can't read it. That is an accepted risk for a request still running on the old version during the switch, for old deployment-specific addresses, and for a rollback, which needs those trips dated first.

## Checks

Unit tests for stages, people, now and next, recap sums, schemas and services. By eye at 390px and 1440px in every stage, as member and guest. The migration can't be run against a real database by the agent.

## Codex's review

Taken: empty split when everyone said Can't; taking turns on the trip row; rechecking membership inside the write; keeping answers from the trip's start; the budget going first; guarding exports and tabs for undated trips; one shared clock; answers reachable after lock-in; refreshing ideas after someone leaves.

Done differently:

- **A staged release for the new notification type:** avoided by not adding one.
- **Holding back undated trips until old servers drain:** not done. The exposure is short and small, and is written down above.
- **Saving lock notices in the same transaction:** not done. Best effort is how every notice in the app works.
- **Removing emails and payment details from existing guest responses:** left for the user to decide, as a separate change.
