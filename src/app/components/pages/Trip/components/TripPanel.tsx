import { cn } from "@/src/lib/utils";
import type { Activity, Group, Trip } from "@/src/shared/types";
import ExpensesComponent from "../../Expenses";
import { hasDates } from "../../../shared/tripDates";
import { tripScheme } from "../../../shared/tripScheme";
import type { TabType } from "../tripTabs";
import { dayKey } from "../tripView";
import { CalendarView } from "./CalendarView";
import { DayView } from "./DayView";
import { TimelineView } from "./TimelineView";

interface TripPanelProps {
  group: Group;
  trip: Trip;
  activeTab: TabType;
  /** Which side the panel slides in from; none on the first visit. */
  direction?: "goL" | "goR";
  /** The day the Day tab opens on (0-based); set by tapping a day in the Calendar tab. */
  dayIndex: number;
  onPickDay: (tripDay: number) => void;
  /** Leave both out for a guest. */
  onUpdateActivity?: (id: string, updates: Partial<Activity>) => void;
  onToggleDone?: (id: string) => void;
  /** Someone peeking in with a group code: no adding, ticking or dragging. */
  guest?: boolean;
}

/** What the open tab shows. */
export function TripPanel({
  group,
  trip,
  activeTab,
  direction,
  dayIndex,
  onPickDay,
  onUpdateActivity,
  onToggleDone,
  guest = false,
}: TripPanelProps) {
  const base = `/group/${group.id}/trip/${trip.id}`;
  const days = hasDates(trip) && {
    startDate: new Date(trip.startDate),
    endDate: new Date(trip.endDate),
    activities: trip.activities ?? [],
    activityHref: (activity: Activity) => `${guest ? "/guest" : ""}${base}/activities/${activity.id}`,
    onToggleDone,
  };

  const panel = () => {
    // Without dates there are no days to show, whatever tab a link asks for.
    if (!days) return <ExpensesComponent groupId={group.id} tripId={trip.id} guest={guest} />;
    switch (activeTab) {
      case "expenses":
        return <ExpensesComponent groupId={group.id} tripId={trip.id} guest={guest} />;
      case "calendar":
        return <CalendarView {...days} scheme={tripScheme(trip.id, group.colorScheme)} onPickDay={onPickDay} />;
      case "schedule":
        return <TimelineView {...days} onUpdateActivity={onUpdateActivity} />;
      default:
        return (
          <DayView
            {...days}
            initialDay={dayIndex}
            addHref={guest ? undefined : (date) => `${base}/activities/add?date=${dayKey(date)}`}
          />
        );
    }
  };

  return (
    <div key={activeTab} id='trip-panel' role='tabpanel' aria-labelledby={`tab-${activeTab}`} className={cn(direction)}>
      {panel()}
    </div>
  );
}
