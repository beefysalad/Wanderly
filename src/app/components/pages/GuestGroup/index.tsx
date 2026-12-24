"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";
import { useGroupAsGuest } from "@/src/hooks/useGroups";
import { useSocketGroupUpdates } from "@/src/hooks/useSocketGroupUpdates";
import { copyToClipboard } from "@/src/lib/utils/clipboard";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { GroupFields, GroupHero } from "../Group/GroupTop";
import { GroupTrips } from "../Group/GroupTrips";

const GuestGroupComponent = ({ groupId }: { groupId: string }) => {
  const router = useRouter();
  const groupQuery = useGroupAsGuest(groupId);
  const { data: group, isLoading } = groupQuery;
  const today = useMemo(() => new Date(), []);

  // Enable real-time updates for this group via Socket.IO
  useSocketGroupUpdates(groupId);

  if (isLoading) {
    return (
      <GuestShell bodyClass='flush'>
        <LoadingState />
      </GuestShell>
    );
  }

  const failed = blockingQuery(groupQuery);
  if (failed) {
    return (
      <GuestShell>
        <StateMessage variant='error' query={failed} what='this group' signInHref='/guest/join' />
      </GuestShell>
    );
  }

  if (!group) {
    return (
      <GuestShell>
        <StateMessage
          title="We can't find this group"
          body='It may have been deleted.'
          actionLabel='Go home'
          onAction={() => router.push("/")}
        />
      </GuestShell>
    );
  }

  const copyCode = async () => {
    if (await copyToClipboard(group.code)) toast.success("Group code copied to clipboard!");
    else toast.error("Failed to copy group code");
  };

  return (
    <GuestShell group={group} hero={<GroupHero group={group} />} bodyClass='flush'>
      <GroupFields group={group} membersHref={`/guest/group/${group.id}/members`} onCopyCode={copyCode} />
      <GroupTrips group={group} today={today} base='/guest' />
    </GuestShell>
  );
};

export default GuestGroupComponent;
