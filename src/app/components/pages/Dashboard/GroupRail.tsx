import { Plus } from "lucide-react";
import Link from "next/link";
import type { Group } from "@/src/shared/types";
import { GroupCard } from "../../shared/Cards/GroupCard";

/** Your groups as a row of posters that scrolls sideways. */
export function GroupRail({ groups, today }: { groups: Group[]; today: Date }) {
  return (
    <section className='sec'>
      <div className='sh'>
        <h2>Your groups</h2>
        <Link className='lnk' href='/groups'>
          See all {groups.length}
        </Link>
      </div>
      <div className='rail' tabIndex={0} aria-label='Your groups' role='group'>
        {groups.map((group, index) => (
          <GroupCard key={group.id} group={group} today={today} index={index} from='home-rail' />
        ))}
        <Link className='gcard add' href='/group/create'>
          <Plus className='ic' />
          <strong>New group</strong>
        </Link>
      </div>
    </section>
  );
}
