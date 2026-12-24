import type { Group } from "@/src/shared/types";
import { getVibeInfo } from "@/src/lib/utils/groupColors";
import { VibePicture } from "../Kit/art/VibePicture";
import { cssVars } from "../Kit/cssVars";
import { MorphLink } from "../Kit/MorphPicture";
import { AvatarStack } from "../UserAvatar";
import { groupPeople } from "../groupPeople";
import { nextTripLine } from "../tripDates";

interface GroupCardProps {
  group: Group;
  today: Date;
  index: number;
  /** The list it is in, for the page transition. */
  from: string;
}

/** A group as a poster of its vibe, with what's coming next and who's in it. */
export function GroupCard({ group, today, index, from }: GroupCardProps) {
  return (
    <MorphLink
      className='gcard'
      href={`/group/${group.id}`}
      to={`group-${group.id}`}
      from={from}
      picture={<VibePicture scheme={group.colorScheme} />}
      style={cssVars({ i: index })}
    >
      <span className='shade' />
      <span className='gt'>
        <small>{getVibeInfo(group.colorScheme).name}</small>
        <strong>{group.name}</strong>
        <em>{nextTripLine(group.trips ?? [], today)}</em>
      </span>
      <AvatarStack people={groupPeople(group)} max={3} />
    </MorphLink>
  );
}
