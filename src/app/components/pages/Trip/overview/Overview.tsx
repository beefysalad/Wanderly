import type { Group, Trip } from "@/src/shared/types";
import { Btn } from "../../../shared/Kit/Button";
import { EmptyCard } from "../../../shared/Kit/EmptyCard";
import { hasDates } from "../../../shared/tripDates";
import { tripScheme } from "../../../shared/tripScheme";
import type { DaysProps } from "../components/DayView";
import type { TripActions } from "../useTripActions";
import type { TripView } from "../useTripView";
import type { Me } from "./AnswerPicker";
import { Deciding } from "./Deciding";
import { LockedIn } from "./LockedIn";
import { Recap } from "./Recap";
import { Today } from "./Today";

export interface OverviewProps {
  trip: Trip;
  group: Group;
  view: TripView;
  /** The day by day plan; null while the trip has no dates. */
  days: (DaysProps & { initialDay: number }) | null;
  me?: Me;
  /** Left out for a guest, who only looks. */
  actions?: TripActions;
}

/** The first tab, which leads with whatever matters at the trip's stage. */
export function Overview(props: OverviewProps) {
  const { trip, group, view, actions } = props;

  switch (view.stage) {
    case "deciding":
      return <Deciding {...props} />;
    case "locked":
      return <LockedIn {...props} />;
    case "cancelled":
      return (
        <EmptyCard
          scheme={tripScheme(trip.id, group.colorScheme)}
          title='This trip is cancelled'
          body='Its plans and expenses are still here.'
        >
          {actions ? (
            <Btn disabled={actions.isChangingStage} onClick={actions.bringBack}>
              Bring it back
            </Btn>
          ) : null}
        </EmptyCard>
      );
    case "live":
      return <Today {...props} />;
    case "wrapped":
      return hasDates(trip) ? <Recap {...props} trip={trip} /> : null;
  }
}
