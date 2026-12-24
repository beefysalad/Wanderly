"use client";

import { EllipsisVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroup } from "@/src/hooks/useGroups";
import { useMarkNotificationRead, useNotifications } from "@/src/hooks/useNotifications";
import { useSocketGroupUpdates } from "@/src/hooks/useSocketGroupUpdates";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import { AlertRow } from "../../shared/Cards/AlertRow";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { GroupSheets } from "./GroupSheets";
import { GroupFields, GroupHero } from "./GroupTop";
import { GroupTrips } from "./GroupTrips";
import { useGroupActions } from "./useGroupActions";

const GroupComponent = ({ param }: { param: string }) => {
  const router = useRouter();
  const groupQuery = useGroup(param);
  const { data: groupData, isLoading } = groupQuery;
  const { data: notificationsData } = useNotifications({ limit: 80 });
  const markRead = useMarkNotificationRead();
  const group = groupData?.group || null;
  const actions = useGroupActions(group);
  const { user } = useCurrentUser();
  const today = useMemo(() => new Date(), []);

  // Enable real-time updates for this group via Socket.IO
  useSocketGroupUpdates(param);

  const back = { href: "/groups", crumb: group?.name ?? "Group" };

  if (isLoading) {
    return (
      <AppShell back={back}>
        <LoadingState />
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
        title="We can't find this group"
        body="It may have been deleted, or you're no longer in it."
        actionLabel='Go to groups'
        onAction={() => router.push("/groups")}
      />
    );
  }

  const isOwner = !!user?.email && group.createdByEmail === user.email;
  const recent = (notificationsData?.notifications ?? [])
    .filter((notification) => notification.relatedGroupId === group.id)
    .slice(0, 5);

  return (
    <AppShell
      back={back}
      hero={<GroupHero group={group} />}
      bodyClass='flush'
      right={
        <button id='group-menu' type='button' className='rnd' aria-haspopup='dialog' aria-label='Group actions' onClick={() => actions.openModal("menu")}>
          <EllipsisVertical className='ic' />
        </button>
      }
    >
      <GroupFields
        group={group}
        membersHref={`/group/${group.id}/members`}
        onCopyCode={actions.copyCode}
        onInvite={actions.copyInviteLink}
      />
      <GroupTrips group={group} today={today} />
      <section className='sec'>
        <h2>Recent activity</h2>
        <div className='list'>
          {recent.map((notification, index) => (
            <AlertRow
              key={notification.id}
              notification={notification}
              index={index}
              onOpen={({ id, read }) => {
                if (!read) markRead.mutate(id);
              }}
            />
          ))}
          {recent.length === 0 ? <p className='mute'>Nothing new in this group.</p> : null}
        </div>
      </section>
      <GroupSheets group={group} isOwner={isOwner} actions={actions} />
    </AppShell>
  );
};

export default GroupComponent;
