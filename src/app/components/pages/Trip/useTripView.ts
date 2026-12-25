import { useState } from "react";
import { useNow } from "@/src/hooks/useNow";
import type { Trip } from "@/src/shared/types";
import { dayDiff, hasDates } from "../../shared/tripDates";
import { tripStage } from "../../shared/tripStage";
import { resolveTab, tripTabs } from "./tripTabs";
import { useTripTab } from "./useTripTab";

/** What the trip page shows right now, for members and guests alike: the stage, its tabs, the open tab and day. */
export function useTripView(trip: Trip | null) {
  const now = useNow();
  const stage = trip ? tripStage(trip, now) : "deciding";
  const tabs = tripTabs({ stage, dated: !!trip && hasDates(trip) });
  const { activeTab, direction, changeTab } = useTripTab(tabs);
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const today = trip && hasDates(trip) && stage === "live" ? dayDiff(new Date(trip.startDate), now) : 0;

  return {
    now,
    stage,
    tabs,
    activeTab,
    direction,
    changeTab,
    /** The recap brings its own picture, so the page goes without a hero. */
    showsHero: !(stage === "wrapped" && activeTab === "overview"),
    /** The day (0-based) the days open on: the one tapped in the calendar, or today. */
    dayIndex: pickedDay ?? today,
    pickDay: (day: number) => {
      setPickedDay(day);
      changeTab(resolveTab("daily", tabs));
    },
  };
}

export type TripView = ReturnType<typeof useTripView>;
