"use client";

import { Copy, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { copyToClipboard } from "@/src/lib/utils/clipboard";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useGroup, useGroupAsGuest } from "@/src/hooks/useGroups";
import { AppShell } from "../../shared/AppShell/AppShell";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import { Btn } from "../../shared/Kit/Button";
import { cssVars } from "../../shared/Kit/cssVars";
import { Title } from "../../shared/Kit/Title";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { UserAvatar } from "../../shared/UserAvatar";
import { paletteFor } from "../../shared/avatarUtils";
import { memberRows } from "./memberView";

interface IMembersComponent {
  groupId: string;
  /** Someone peeking in with a group code: read-only, without the invite card. */
  guest?: boolean;
}

const MembersComponent = ({ groupId, guest = false }: IMembersComponent) => {
  const memberQuery = useGroup(guest ? null : groupId);
  const guestQuery = useGroupAsGuest(guest ? groupId : null);
  const { data: memberGroup, isLoading: loadingMember } = memberQuery;
  const { data: guestGroup, isLoading: loadingGuest } = guestQuery;
  const { user } = useCurrentUser();
  const group = (guest ? guestGroup : memberGroup?.group) || null;
  const isLoading = guest ? loadingGuest : loadingMember;
  const back = { href: `${guest ? "/guest" : ""}/group/${groupId}`, crumb: group?.name ?? "Group" };

  const wrap = (children: ReactNode) =>
    guest ? (
      <GuestShell group={group} back={back}>
        {children}
      </GuestShell>
    ) : (
      <AppShell back={back}>{children}</AppShell>
    );

  if (isLoading) {
    return wrap(<LoadingState />);
  }

  const failed = blockingQuery(guest ? guestQuery : memberQuery);
  if (failed) {
    return wrap(
      <StateMessage
        variant='error'
        query={failed}
        what="this group's members"
        signInHref={guest ? "/guest/join" : undefined}
      />,
    );
  }

  if (!group) {
    return wrap(
      <StateMessage title="We can't find this group" body="It may have been deleted, or you're no longer in it." />,
    );
  }

  const rows = memberRows(group, user?.email ?? "");

  const copyCode = async () => {
    if (await copyToClipboard(group.code)) toast.success("Group code copied to clipboard!");
    else toast.error("Failed to copy group code");
  };

  const copyLink = async () => {
    const link = `${window.location.origin}/invite/${group.code}`;
    if (await copyToClipboard(link))
      toast.success("Invite link copied!", { description: "Send it to your friend to join the group." });
    else toast.error("Failed to copy invite link");
  };

  return wrap(
    <>
      <Title
        actions={
          guest ? null : (
            <div className='row'>
              <Btn icon={Link2} small onClick={copyLink}>
                Copy invite link
              </Btn>
              <Btn icon={Copy} tone='line' small onClick={copyCode} aria-label={`Copy group code ${group.code}`}>
                {group.code}
              </Btn>
            </div>
          )
        }
      >
        Members
      </Title>
      <div className='people'>
        {rows.map((row, index) => (
          <div key={row.email} className='person' style={cssVars({ i: index, c: paletteFor(row.email) })}>
            <UserAvatar name={row.name} colorKey={row.email} imageUrl={row.imageUrl} size='xl' />
            <strong>{row.name}</strong>
            {guest ? null : <small>{row.email}</small>}
            <em>
              {row.role}
              {row.isYou ? ", you" : ""}
            </em>
            {row.joined ? <small>{row.joined}</small> : null}
          </div>
        ))}
      </div>
      {guest ? null : (
        <p className='mute tally'>Anyone with the code can also look around as a guest, without an account.</p>
      )}
    </>,
  );
};

export default MembersComponent;
