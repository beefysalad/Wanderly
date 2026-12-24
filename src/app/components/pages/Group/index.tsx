"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroup } from "@/src/hooks/useGroups";
import { useNotifications } from "@/src/hooks/useNotifications";
import { useSocketGroupUpdates } from "@/src/hooks/useSocketGroupUpdates";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import LoadingState from "../../shared/LoadingState";
import NavigationLoader from "../../shared/NavigationLoader";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { upcomingTrips, allTrips } from "../../shared/tripDates";
import { GroupActivity } from "./GroupActivity";
import { GroupHero } from "./GroupHero";
import { GroupMenu } from "./GroupMenu";
import { GroupModals } from "./GroupModals";
import { GroupTrips } from "./GroupTrips";
import { useGroupActions } from "./useGroupActions";

interface IGroupComponent {
  param: string;
}

const GroupComponent = ({ param }: IGroupComponent) => {
  const router = useRouter();
  const groupQuery = useGroup(param);
  const { data: groupData, isLoading } = groupQuery;
  const { data: notificationsData } = useNotifications({ limit: 80 });
  const group = groupData?.group || null;
  const actions = useGroupActions(group);
  const { user } = useCurrentUser();
  const today = useMemo(() => new Date(), []);

  // Enable real-time updates for this group via Socket.IO
  useSocketGroupUpdates(param);

  const isOwner = !!(group && user?.email && group.createdByEmail === user.email);

  const back = { href: "/groups", crumb: "Groups" };

  if (isLoading) {
    return (
      <AppShell level='detail' back={back}>
        <LoadingState className='py-24' />
      </AppShell>
    );
  }

  const failed = blockingQuery(groupQuery);
  if (failed) {
    return <StateCard back={back} variant='error' query={failed} what='this group' />;
  }

  if (!group) {
    return (
      <StateCard
        back={back}
        title='Group not found'
        body="This group doesn't exist or has been removed."
        actionLabel='Go to Groups'
        onAction={() => router.push("/groups")}
      />
    );
  }

  const trips = group.trips ?? [];
  const upcoming = upcomingTrips(allTrips([group]), today).length;
  const recentActivity = (notificationsData?.notifications || [])
    .filter((notification) => notification.relatedGroupId === group.id)
    .slice(0, 5);

  return (
    <AppShell level='detail' back={{ ...back, crumb: "Groups" }}>
      <div className='flex flex-col gap-6'>
        <GroupHero
          group={group}
          upcomingCount={upcoming}
          membersHref={`/group/${group.id}/members`}
          onCopyCode={actions.copyCode}
          onInvite={actions.copyInviteLink}
          menu={
            <GroupMenu
              isOwner={isOwner}
              onSettings={() => actions.openModal("edit")}
              onDelete={() => actions.openModal("delete")}
              onLeave={() => actions.openModal("leave")}
            />
          }
        />

        <div className='flex flex-wrap items-start gap-6'>
          <GroupTrips
            trips={trips}
            today={today}
            tripHref={(tripId) => `/group/${group.id}/trip/${tripId}`}
            newTripHref={`/group/${group.id}/trips/create`}
          />
          <GroupActivity notifications={recentActivity} />
        </div>
      </div>

      <GroupModals group={group} actions={actions} />

      {actions.isNavigating ? <NavigationLoader message='Loading' /> : null}
    </AppShell>
  );
};

export default GroupComponent;
