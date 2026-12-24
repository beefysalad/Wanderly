import Link from "next/link";
import { getVibeInfo } from "@/src/lib/utils/groupColors";
import type { Group } from "@/src/shared/types";
import { cssVars } from "../../shared/Kit/cssVars";
import { Hero } from "../../shared/Kit/Hero";
import { RisingWords } from "../../shared/Kit/Title";
import { AvatarStack } from "../../shared/UserAvatar";
import { groupPeople } from "../../shared/groupPeople";

/** The group's cover photo or landscape, with its name and vibe. */
export function GroupHero({ group }: { group: Group }) {
  const vibe = getVibeInfo(group.colorScheme);
  return (
    <Hero scheme={group.colorScheme} cover={group.coverImage} morphId={`group-${group.id}`}>
      <h1 className='big md'>
        <RisingWords text={group.name} />
      </h1>
      <p>
        {group.emoji && group.emoji !== vibe.emoji ? `${group.emoji} ` : ""}
        {vibe.name} group
      </p>
    </Hero>
  );
}

interface GroupFieldsProps {
  group: Group;
  membersHref: string;
  onCopyCode: () => void;
  /** Left out for a read-only viewer. */
  onInvite?: () => void;
}

/** Who is in the group, its code, and the invite link. */
export function GroupFields({ group, membersHref, onCopyCode, onInvite }: GroupFieldsProps) {
  const members = group.memberEmails?.length ?? 0;
  return (
    <div className='split2 g'>
      <Link className='field f-deep' href={membersHref} style={cssVars({ i: 0 })}>
        <span>Members</span>
        <b className='sm'>
          <AvatarStack people={groupPeople(group)} />
        </b>
        <small>
          {members} {members === 1 ? "person" : "people"}, see everyone
        </small>
      </Link>
      <button type='button' className='field f-amber code' onClick={onCopyCode} style={cssVars({ i: 1 })}>
        <span>Group code</span>
        <b>{group.code}</b>
        <small>Tap to copy</small>
      </button>
      {onInvite ? (
        <button type='button' className='field f-blue' onClick={onInvite} style={cssVars({ i: 2 })}>
          <span>Bring someone</span>
          <b className='sm'>Copy invite link</b>
          <small>They join in one tap</small>
        </button>
      ) : null}
    </div>
  );
}
