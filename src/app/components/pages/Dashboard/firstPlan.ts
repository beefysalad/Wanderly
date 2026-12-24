import type { Activity } from "@/src/shared/types";
import { dayStart } from "../../shared/tripDates";

/** The next thing to do on a trip: the earliest activity not ticked off, timed ones first within a day. */
export function firstPlan(activities: Activity[]): Activity | undefined {
  return activities
    .filter((activity) => !activity.done)
    .sort(
      (a, b) =>
        dayStart(a.date).getTime() - dayStart(b.date).getTime() ||
        (a.startTime || "99").localeCompare(b.startTime || "99"),
    )[0];
}
