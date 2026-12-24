import { cn } from "@/src/lib/utils";
import type { Activity, Group, Trip } from "@/src/shared/types";
import ExpensesComponent from "../../Expenses";
import { hasDates } from "../../../shared/tripDates";
import { tripScheme } from "../../../shared/tripScheme";
import type { Me } from "../overview/AnswerPicker";
import { Overview } from "../overview/Overview";
import { dayKey } from "../tripView";
import type { TripActions } from "../useTripActions";
import type { TripView } from "../useTripView";
import { CalendarView } from "./CalendarView";
import { DayView } from "./DayView";
import { TimelineView } from "./TimelineView";

interface TripPanelProps {
  group: Group;
  trip: Trip;
  view: TripView;
  me?: Me;
  /** Left out for someone peeking in with a group code: no adding, ticking or dragging. */
  actions?: TripActions;
}

/** What the open tab shows. */
export function TripPanel({ group, trip, view, me, actions }: TripPanelProps) {
  const { activeTab, direction } = view;
  const guest = !actions;
  const base = `/group/${group.id}/trip/${trip.id}`;
  const days = hasDates(trip)
    ? {
        startDate: new Date(trip.startDate),
        endDate: new Date(trip.endDate),
        activities: trip.activities ?? [],
        activityHref: (activity: Activity) => `${guest ? "/guest" : ""}${base}/activities/${activity.id}`,
        onToggleDone: actions?.toggleDone,
      }
    : null;
  const dayView = days && {
    ...days,
    initialDay: view.dayIndex,
    addHref: guest ? undefined : (date: Date) => `${base}/activities/add?date=${dayKey(date)}`,
  };

  const panel = () => {
    if (activeTab === "expenses") return <ExpensesComponent groupId={group.id} tripId={trip.id} guest={guest} />;
    // Trips without dates only have these two tabs.
    if (activeTab === "overview" || !days || !dayView) {
      return <Overview trip={trip} group={group} view={view} days={dayView} me={me} actions={actions} />;
    }
    if (activeTab === "calendar") {
      return <CalendarView {...days} scheme={tripScheme(trip.id, group.colorScheme)} onPickDay={view.pickDay} />;
    }
    if (activeTab === "schedule") return <TimelineView {...days} onUpdateActivity={actions?.changeActivity} />;
    return <DayView {...dayView} />;
  };

  return (
    <div key={activeTab} id='trip-panel' role='tabpanel' aria-labelledby={`tab-${activeTab}`} className={cn(direction)}>
      {panel()}
    </div>
  );
}
