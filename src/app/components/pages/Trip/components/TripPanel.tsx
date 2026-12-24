import { cn } from "@/src/lib/utils";
import type { Activity, Group, Trip } from "@/src/shared/types";
import BudgetComponent from "../../Budget";
import ExpensesComponent from "../../Expenses";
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
  /** Someone peeking in with a group code: no adding, ticking, dragging or budget. */
  guest?: boolean;
}

const toDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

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
  const days = {
    startDate: toDate(trip.startDate),
    endDate: toDate(trip.endDate),
    activities: trip.activities ?? [],
    activityHref: (activity: Activity) => `${guest ? "/guest" : ""}${base}/activities/${activity.id}`,
    onToggleDone,
  };

  const panel = () => {
    switch (activeTab) {
      case "expenses":
        return <ExpensesComponent groupId={group.id} tripId={trip.id} guest={guest} />;
      case "budget":
        return guest ? null : <BudgetComponent groupId={group.id} tripId={trip.id} />;
      case "calendar":
        return <CalendarView {...days} scheme={group.colorScheme} onPickDay={onPickDay} />;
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
