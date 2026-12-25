import { IdeaList } from "./IdeaList";
import { ReadyCard } from "./ReadyCard";
import type { OverviewProps } from "./Overview";
import { WhosIn } from "./WhosIn";

/** Before anything is certain: who's coming, what to do, and what is left to settle. */
export function Deciding({ trip, group, view, me, actions }: OverviewProps) {
  return (
    <div className='decide'>
      <WhosIn
        trip={trip}
        group={group}
        now={view.now}
        title={actions ? "Are you going?" : "Who's going"}
        me={actions && me}
      />
      <IdeaList trip={trip} group={group} title='What should we do?' me={actions && me} />
      <ReadyCard trip={trip} group={group} onLock={actions && (() => actions.openSheet("lock"))} />
    </div>
  );
}
