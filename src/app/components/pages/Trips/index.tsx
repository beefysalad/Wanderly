"use client";

import { useMemo } from "react";
import { useGroups } from "@/src/hooks/useGroups";
import { useNow } from "@/src/hooks/useNow";
import { AppShell } from "../../shared/AppShell/AppShell";
import { TripTicket } from "../../shared/Cards/TripTicket";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import { Title } from "../../shared/Kit/Title";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { allTrips, pastTrips, undatedTrips, upcomingTrips } from "../../shared/tripDates";

const TripsComponent = () => {
  const groupsQuery = useGroups();
  const { data, isLoading } = groupsQuery;
  const failed = blockingQuery(groupsQuery);
  const today = useNow();

  const { trips, upcoming, undated, past } = useMemo(() => {
    const trips = allTrips(data?.groups ?? []);
    const past = pastTrips(trips, today);
    const ahead = upcomingTrips(trips, today);
    // A cancelled trip that hasn't happened yet still deserves a place, so it is listed after the upcoming ones.
    const over = new Set(past.map(({ id }) => id));
    const cancelled = trips.filter((trip) => trip.status === "cancelled" && !over.has(trip.id));
    return { trips, past, undated: undatedTrips(trips), upcoming: [...ahead, ...cancelled] };
  }, [data, today]);

  return (
    <AppShell>
      <Title>Trips</Title>
      {isLoading ? <LoadingState /> : null}
      {failed ? <StateMessage variant='error' query={failed} what='your trips' /> : null}
      {!isLoading && !failed && trips.length === 0 ? (
        <EmptyCard
          scheme='amber'
          title='No trips yet'
          body='Trips live inside a group. Create one or join with a code.'
        >
          <BtnLink href='/group/create'>Create group</BtnLink>
          <BtnLink href='/group/join' tone='line'>
            Join with code
          </BtnLink>
        </EmptyCard>
      ) : null}
      {trips.length > 0 ? (
        <section className='sec first'>
          <h3>Upcoming</h3>
          <div className='ticks'>
            {upcoming.map((trip, index) => (
              <TripTicket key={trip.id} trip={trip} today={today} index={index} from='trips' />
            ))}
            {upcoming.length === 0 ? <p className='mute'>Nothing planned yet.</p> : null}
          </div>
        </section>
      ) : null}
      {undated.length > 0 ? (
        <section className='sec'>
          <h3>No dates yet</h3>
          <div className='ticks'>
            {undated.map((trip, index) => (
              <TripTicket key={trip.id} trip={trip} today={today} index={index} from='trips' />
            ))}
          </div>
        </section>
      ) : null}
      {past.length > 0 ? (
        <section className='sec'>
          <h3>Past</h3>
          <div className='ticks'>
            {past.map((trip, index) => (
              <TripTicket key={trip.id} trip={trip} today={today} index={index} from='trips' past />
            ))}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
};

export default TripsComponent;
