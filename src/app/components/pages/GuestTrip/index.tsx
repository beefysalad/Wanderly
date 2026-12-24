"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useGroupAsGuest } from "@/src/hooks/useGroups";
import { useSocketGroupUpdates } from "@/src/hooks/useSocketGroupUpdates";
import type { Trip } from "@/src/shared/types";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { TripHero } from "../Trip/components/TripHero";
import { TripPanel } from "../Trip/components/TripPanel";
import { TripTabs } from "../Trip/components/TripTabs";
import { GUEST_TABS } from "../Trip/tripTabs";
import { useTripTab } from "../Trip/useTripTab";

const GuestTripComponent = ({ groupId, tripId }: { tripId: string; groupId: string }) => {
  const router = useRouter();
  const groupQuery = useGroupAsGuest(groupId);
  const { data: group, isLoading } = groupQuery;
  const trip = group?.trips?.find((t: Trip) => t.id === tripId) || null;
  const { activeTab, direction, changeTab } = useTripTab(GUEST_TABS);
  const [dayIndex, setDayIndex] = useState(0);

  // Enable real-time updates for this group via Socket.IO
  useSocketGroupUpdates(groupId);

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
      hero={<TripHero trip={trip} group={group} />}
      below={<TripTabs tabs={GUEST_TABS} activeTab={activeTab} onChange={changeTab} />}
    >
      <TripPanel
        group={group}
        trip={trip}
        activeTab={activeTab}
        direction={direction}
        dayIndex={dayIndex}
        onPickDay={(day) => {
          setDayIndex(day);
          changeTab("daily");
        }}
        guest
      />
    </GuestShell>
  );
};

export default GuestTripComponent;
