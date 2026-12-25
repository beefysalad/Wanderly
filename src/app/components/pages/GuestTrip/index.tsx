"use client";

import { useRouter } from "next/navigation";
import { useGroupAsGuest } from "@/src/hooks/useGroups";
import { useGroupUpdates } from "@/src/hooks/useGroupUpdates";
import type { Trip } from "@/src/shared/types";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { TripHero } from "../Trip/components/TripHero";
import { TripPanel } from "../Trip/components/TripPanel";
import { TripTabs } from "../Trip/components/TripTabs";
import { useTripView } from "../Trip/useTripView";

const GuestTripComponent = ({ groupId, tripId }: { tripId: string; groupId: string }) => {
  const router = useRouter();
  const groupQuery = useGroupAsGuest(groupId);
  const { data: group, isLoading } = groupQuery;
  const trip = group?.trips?.find((t: Trip) => t.id === tripId) || null;
  const view = useTripView(trip);

  useGroupUpdates(groupId);

  const back = { href: `/guest/group/${groupId}`, crumb: trip?.name ?? "Trip" };
  const failed = blockingQuery(groupQuery);

  if (isLoading || failed || !trip || !group) {
    return (
      <GuestShell group={group} back={back}>
        {isLoading ? (
          <LoadingState />
        ) : failed ? (
          <StateMessage variant='error' query={failed} what='this trip' signInHref='/guest/join' />
        ) : (
          <StateMessage
            title="We can't find this trip"
            body='It may have been deleted.'
            actionLabel='Back to the group'
            onAction={() => router.push(`/guest/group/${groupId}`)}
          />
        )}
      </GuestShell>
    );
  }

  return (
    <GuestShell
      group={group}
      back={back}
      hero={view.showsHero ? <TripHero trip={trip} group={group} view={view} /> : undefined}
      below={<TripTabs tabs={view.tabs} activeTab={view.activeTab} onChange={view.changeTab} />}
    >
      <TripPanel group={group} trip={trip} view={view} />
    </GuestShell>
  );
};

export default GuestTripComponent;
