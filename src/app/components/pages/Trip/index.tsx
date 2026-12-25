"use client";

import { EllipsisVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Trip } from "@/src/shared/types";
import { useGroup } from "@/src/hooks/useGroups";
import { useCurrentUserDB } from "@/src/hooks/useProfile";
import { useGroupUpdates } from "@/src/hooks/useGroupUpdates";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { TripHero } from "./components/TripHero";
import { TripPanel } from "./components/TripPanel";
import { TripSheets } from "./components/TripSheets";
import { TripTabs } from "./components/TripTabs";
import { useItineraryImage } from "./poster/useItineraryImage";
import { useTripActions } from "./useTripActions";
import { useTripView } from "./useTripView";

const TripComponent = ({ groupId, tripId }: { tripId: string; groupId: string }) => {
  const router = useRouter();
  const groupQuery = useGroup(groupId);
  const { data: groupData, isLoading } = groupQuery;
  const group = groupData?.group || null;
  const trip = group?.trips?.find((t: Trip) => t.id === tripId) || null;
  const { data: dbUser } = useCurrentUserDB();
  const currentUserId = dbUser?.id;
  const view = useTripView(trip);
  const actions = useTripActions(groupId, tripId, trip);
  const image = useItineraryImage(trip, group);

  useGroupUpdates(groupId);

  const back = { href: `/group/${groupId}`, crumb: trip?.name ?? "Trip" };

  if (isLoading) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = blockingQuery(groupQuery);
  if (failed) {
    return <StateCard back={back} variant='error' query={failed} what='this trip' />;
  }

  if (!trip || !group) {
    return (
      <StateCard
        back={back}
        title="We can't find this trip"
        body="It may have been deleted, or you're no longer in the group."
        actionLabel='Go to the group'
        onAction={() => router.push(`/group/${groupId}`)}
      />
    );
  }

  // Mirrors the server: the creator deletes a trip, or the group owner once the creator's account is gone.
  const ownerId = group.createdByEmail ? group.memberIds?.[group.createdByEmail] : undefined;
  const canDelete = Boolean(currentUserId && (trip.createdById ?? ownerId) === currentUserId);

  return (
    <AppShell
      back={back}
      hero={
        view.showsHero ? (
          <TripHero trip={trip} group={group} view={view} isMine={!!currentUserId && trip.createdById === currentUserId} />
        ) : undefined
      }
      below={<TripTabs tabs={view.tabs} activeTab={view.activeTab} onChange={view.changeTab} />}
      right={
        <button id='trip-menu' type='button' className='rnd' aria-haspopup='dialog' aria-label='Trip actions' onClick={() => actions.openSheet("menu")}>
          <EllipsisVertical className='ic' />
        </button>
      }
    >
      <TripPanel
        group={group}
        trip={trip}
        view={view}
        me={{
          id: currentUserId,
          name: dbUser?.name || dbUser?.email.split("@")[0] || "You",
          imageUrl: dbUser?.imageUrl ?? undefined,
        }}
        actions={actions}
      />
      <TripSheets
        trip={trip}
        group={group}
        stage={view.stage}
        currentUserId={currentUserId}
        editHref={`/group/${groupId}/trip/${tripId}/edit`}
        canDelete={canDelete}
        actions={actions}
        image={image}
      />
    </AppShell>
  );
};

export default TripComponent;
