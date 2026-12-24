import { Plus } from "lucide-react";
import { useMemo } from "react";
import type { Group } from "@/src/shared/types";
import { TripTicket } from "../../shared/Cards/TripTicket";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { allTrips, pastTrips } from "../../shared/tripDates";

interface GroupTripsProps {
  group: Group;
  today: Date;
  /** "/guest" for a read-only viewer, who can't add trips either. */
  base?: "/guest";
}

/** The group's trips: the ones ahead soonest first, then the past ones. */
export function GroupTrips({ group, today, base }: GroupTripsProps) {
  const { ahead, past } = useMemo(() => {
    const trips = allTrips([group]);
    const past = pastTrips(trips, today);
    const ahead = trips
      .filter((trip) => !past.includes(trip))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    return { ahead, past };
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
          body='Pick some dates and the group can start adding plans.'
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
