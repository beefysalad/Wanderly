import { CircleCheck, CircleDashed, Lock } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { Group, Trip } from "@/src/shared/types";
import { Btn, BtnLink } from "../../../shared/Kit/Button";
import { hasDates } from "../../../shared/tripDates";
import { lockChecklist } from "../../../shared/tripStage";

interface ReadyCardProps {
  trip: Trip;
  group: Group;
  /** Left out for a guest. */
  onLock?: () => void;
}

/** What is settled and what isn't. Only missing dates keep a trip from being locked in. */
export function ReadyCard({ trip, group, onLock }: ReadyCardProps) {
  const action = hasDates(trip) ? (
    <Btn tone='navy' icon={Lock} onClick={onLock}>
      Lock it in
    </Btn>
  ) : (
    <BtnLink tone='navy' href={`/group/${group.id}/trip/${trip.id}/edit`}>
      Set the dates first
    </BtnLink>
  );

  return (
    <section className='sec ready'>
      <h2>{onLock ? "Ready to lock it in?" : "Still being decided"}</h2>
      <ul>
        {lockChecklist(trip, group).map(({ key, label, detail, ok }) => (
          <li key={key} className={cn(!ok && "open")}>
            {ok ? <CircleCheck className='ic' /> : <CircleDashed className='ic' />}
            <span>{label}</span>
            <em>{detail}</em>
          </li>
        ))}
      </ul>
      {onLock ? action : null}
    </section>
  );
}
