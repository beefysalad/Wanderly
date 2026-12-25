import type { Group, Trip } from "@/src/shared/types";
import { activitiesOn, tripDays } from "../pages/Trip/tripView";
import { dayStart, hasDates, shortRange } from "./tripDates";
import { answerGroups } from "./tripPeople";

/** Where a trip is, from first idea to memory. Only "locked" and "cancelled" are decided by someone. */
export type TripStage = "deciding" | "locked" | "live" | "wrapped" | "cancelled";

export const STAGE_LABEL: Record<TripStage, string> = {
  deciding: "Deciding",
  locked: "Locked in",
  live: "Happening now",
  wrapped: "Wrapped",
  cancelled: "Cancelled",
};

/** The dates have the last word: a trip nobody locked in still happens, and still ends. */
export function tripStage(trip: Trip, now: Date): TripStage {
  if (trip.status === "cancelled") return "cancelled";
  if (!hasDates(trip)) return "deciding";
  const today = dayStart(now);
  if (dayStart(trip.endDate) < today) return "wrapped";
  if (dayStart(trip.startDate) <= today) return "live";
  return trip.status === "finalized" ? "locked" : "deciding";
}

/** How many of the members have said whether they're coming. */
export function answeredCount(trip: Trip, group: Group): { answered: number; total: number } {
  const total = group.memberEmails?.length ?? 0;
  return { answered: total - answerGroups(trip, group).waiting.length, total };
}

/** How many of the trip's days have at least one plan; null without dates. */
export function daysPlanned(trip: Trip): { planned: number; total: number } | null {
  if (!hasDates(trip)) return null;
  const days = tripDays(new Date(trip.startDate), new Date(trip.endDate));
  return {
    planned: days.filter((day) => activitiesOn(trip.activities ?? [], day).length > 0).length,
    total: days.length,
  };
}

export interface LockCheck {
  key: "dates" | "place" | "answers" | "plans";
  label: string;
  detail: string;
  ok: boolean;
}

/** What a trip has and still misses before it's locked in. Only the dates are required. */
export function lockChecklist(trip: Trip, group: Group): LockCheck[] {
  const { answered, total } = answeredCount(trip, group);
  const days = daysPlanned(trip);
  return [
    { key: "dates", label: "Dates", detail: days ? shortRange(trip) : "Not set", ok: !!days },
    { key: "place", label: "Place", detail: trip.location || "Not set", ok: !!trip.location },
    { key: "answers", label: "Answers", detail: `${answered} of ${total}`, ok: answered === total },
    {
      key: "plans",
      label: "Days with plans",
      detail: days ? `${days.planned} of ${days.total}` : "Needs dates",
      ok: !!days && days.planned === days.total,
    },
  ];
}
