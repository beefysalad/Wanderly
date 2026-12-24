"use client";

import { useMemo } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroups } from "@/src/hooks/useGroups";
import { useCurrentUserDB } from "@/src/hooks/useProfile";
import { AppShell } from "../../shared/AppShell/AppShell";
import { newestFirst } from "../../shared/AppShell/groupOrder";
import LoadingState from "../../shared/LoadingState";
import WhatsNewModal from "../../shared/Modal/WhatsNewModal";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { allTrips, undatedTrips, upcomingTrips } from "../../shared/tripDates";
import { ComingUp } from "./ComingUp";
import { GroupRail } from "./GroupRail";
import { NextTripFields } from "./NextTripFields";
import { NextTripHero } from "./NextTripHero";
import OnboardingWizard from "./OnboardingWizard";
import { StartHere } from "./StartHere";
import { TripCalendar } from "./TripCalendar";
import { useDashboardEffects } from "./useDashboardEffects";

const DashboardComponent = () => {
  const { user } = useCurrentUser();
  const groupsQuery = useGroups();
  const { data: groupsData, isLoading } = groupsQuery;
  const failed = blockingQuery(groupsQuery);
  const { data: dbUser } = useCurrentUserDB();
  const whatsNew = useDashboardEffects(user);

  // "Today" is fixed for the visit so the calendar and countdowns agree with each other.
  const today = useMemo(() => new Date(), []);
  const groups = useMemo(() => newestFirst(groupsData?.groups ?? []), [groupsData]);
  const trips = useMemo(() => allTrips(groups), [groups]);
  const upcoming = useMemo(() => upcomingTrips(trips, today), [trips, today]);

  if (dbUser && dbUser.hasCompletedOnboarding === false) {
    return <OnboardingWizard user={dbUser} onComplete={() => {}} />;
  }

  const fullName: string = dbUser?.name || user?.displayName || "Traveler";
  const firstName = fullName.trim().split(" ")[0] || "Traveler";
  const next = failed ? undefined : upcoming[0];

  return (
    <AppShell
      hero={next ? <NextTripHero trip={next} firstName={firstName} today={today} /> : undefined}
      bodyClass={next || isLoading || failed ? "flush" : undefined}
    >
      {isLoading ? <LoadingState /> : null}
      {failed ? <StateMessage variant='error' query={failed} what='your trips' /> : null}
      {!isLoading && !failed ? (
        <>
          {next ? <NextTripFields trip={next} /> : <StartHere newestGroup={groups[0]} />}
          {groups.length > 0 ? <GroupRail groups={groups} today={today} /> : null}
          {trips.length > 0 ? (
            <section className='sec two'>
              <TripCalendar trips={trips} today={today} />
              <ComingUp
                upcoming={upcoming}
                undated={undatedTrips(trips)}
                groupCount={groups.length}
                tripCount={trips.length}
                today={today}
              />
            </section>
          ) : null}
        </>
      ) : null}
      <WhatsNewModal open={whatsNew.show} onClose={whatsNew.close} features={whatsNew.features} />
    </AppShell>
  );
};

export default DashboardComponent;
