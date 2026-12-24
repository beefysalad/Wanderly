import { Plus } from "lucide-react";
import { useMemo } from "react";
import type { Group } from "@/src/shared/types";
import { TripTicket } from "../../shared/Cards/TripTicket";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { allTrips, hasDates, pastTrips } from "../../shared/tripDates";

interface GroupTripsProps {
  group: Group;
  today: Date;
  /** "/guest" for a read-only viewer, who can't add trips either. */
  base?: "/guest";
}

/** The group's trips: the ones ahead soonest first, then those without dates, then the past ones. */
export function GroupTrips({ group, today, base }: GroupTripsProps) {
  const { ahead, past } = useMemo(() => {
    const trips = allTrips([group]);
    const past = pastTrips(trips, today);
    const over = new Set(past.map(({ id }) => id));
    const ahead = trips
      .filter(hasDates)
      .filter(({ id }) => !over.has(id))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    return { ahead: [...ahead, ...trips.filter((trip) => !hasDates(trip))], past };
  }, [group, today]);
  const newTripHref = base ? undefined : `/group/${group.id}/trips/create`;
  const none = ahead.length + past.length === 0;

  return (
    <section className='sec'>
      <div className='sh'>
        <h2>Trips</h2>
        {newTripHref && !none ? (
          <BtnLink href={newTripHref} icon={Plus} small>
            New trip
          </BtnLink>
        ) : null}
      </div>
      {none ? (
        <EmptyCard
          scheme={group.colorScheme ?? "orange"}
          title='No trips yet'
          body='Start one now. The dates can come later.'
        >
          {newTripHref ? <BtnLink href={newTripHref}>Plan the first trip</BtnLink> : null}
        </EmptyCard>
      ) : (
        <div className='ticks'>
          {[...ahead, ...past].map((trip, index) => (
            <TripTicket
              key={trip.id}
              trip={trip}
              today={today}
              index={index}
              from='group'
              past={index >= ahead.length}
              base={base}
            />
          ))}
        </div>
      )}
    </section>
  );
}
