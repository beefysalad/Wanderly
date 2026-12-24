import { formatTime12Hour } from "@/src/lib/utils/time";
import type { Activity } from "@/src/shared/types";
import { fullRange, type Dated } from "../../../shared/tripDates";
import { activitiesOn, dayKey, tripDays } from "../tripView";

export interface PosterPlan {
  time: string;
  title: string;
  detail: string;
}

export interface PosterDay {
  day: string;
  weekday: string;
  /** Only when the days fall in more than one month. */
  month?: string;
  plans: PosterPlan[];
}

export interface PosterContent {
  name: string;
  when: string;
  groupName: string;
  days: PosterDay[];
}

/** The ones that don't read well as "By car". */
const MODES: Record<string, string> = { walking: "On foot", commute: "Commute", other: "" };

function timeText({ startTime, endTime, pickupTime }: Activity): string {
  if (!startTime) return pickupTime ? `Pickup ${formatTime12Hour(pickupTime)}` : "Any time";
  const start = formatTime12Hour(startTime);
  if (!endTime) return start;
  const end = formatTime12Hour(endTime);
  return `${start.slice(-3) === end.slice(-3) ? start.slice(0, -3) : start} to ${end}`;
}

function routeText(from?: string, to?: string): string {
  if (from && to) return `${from} to ${to}`;
  if (from) return `From ${from}`;
  return to ? `To ${to}` : "";
}

function detailText(activity: Activity): string {
  const { location, pickupLocation, dropoffLocation, transportationMode: mode, startTime, pickupTime, notes } = activity;
  return [
    location,
    routeText(pickupLocation?.trim(), dropoffLocation?.trim()),
    mode && (MODES[mode] ?? `By ${mode}`),
    // Without a start time, the pickup already leads the plan.
    startTime && pickupTime && `Pickup ${formatTime12Hour(pickupTime)}`,
    notes,
  ]
    .map((part) => part?.trim().replace(/\s+/g, " ").replace(/\.$/, ""))
    .filter(Boolean)
    .join(". ");
}

/** The trip's days, plus any day that only has a plan on it, first to last. */
function daysToShow(trip: Dated, activities: Activity[]): Date[] {
  const days = [
    ...tripDays(new Date(trip.startDate), new Date(trip.endDate)),
    ...activities.map((activity) => new Date(activity.date)),
  ];
  const unique = new Map(days.map((date) => [dayKey(date), date]));
  return [...unique.keys()].sort().map((key) => unique.get(key)!);
}

/** Everything the itinerary poster says, as plain text. */
export function posterContent(trip: Dated, groupName: string, today: Date): PosterContent {
  const activities = trip.activities ?? [];
  const days = daysToShow(trip, activities);
  const months = new Set(days.map((date) => date.getMonth()));
  const place = trip.location?.trim();

  return {
    name: trip.name,
    when: `${fullRange(trip, today)}${place ? `, ${place}` : ""}`,
    groupName,
    days: days.map((date) => ({
      day: String(date.getDate()),
      weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
      month: months.size > 1 ? date.toLocaleDateString("en-US", { month: "short" }) : undefined,
      plans: activitiesOn(activities, date).map((activity) => ({
        time: timeText(activity),
        title: activity.title || "Untitled activity",
        detail: detailText(activity),
      })),
    })),
  };
}
