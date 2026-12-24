import type { Group, Trip } from "@/src/shared/types";
import { answerGroups } from "../../../shared/tripPeople";
import { AvatarStack, type AvatarPerson } from "../../../shared/UserAvatar";
import { AnswerPicker, type Me } from "./AnswerPicker";
import { listNames } from "./names";

function WhoRow({ label, people }: { label: string; people: AvatarPerson[] }) {
  return (
    <div>
      <span>
        {label}
        <small>{people.length > 0 ? listNames(people.map(({ name }) => name)) : "Nobody yet"}</small>
      </span>
      <AvatarStack people={people} max={4} />
    </div>
  );
}

interface WhosInProps {
  trip: Trip;
  group: Group;
  now: Date;
  title: string;
  /** Left out for a guest, and once answers can't change. */
  me?: Me;
}

/** Who is going, who might and who can't, with your own answer on top. */
export function WhosIn({ trip, group, now, title, me }: WhosInProps) {
  const { going, maybe, no, waiting } = answerGroups(trip, group, now);

  return (
    <section className='sec'>
      <h2>{title}</h2>
      {me ? <AnswerPicker trip={trip} me={me} /> : null}
      <div className='who'>
        <WhoRow label='Going' people={going} />
        {maybe.length > 0 ? <WhoRow label='Maybe' people={maybe} /> : null}
        {no.length > 0 ? <WhoRow label="Can't make it" people={no} /> : null}
        {waiting.length > 0 ? <WhoRow label='No answer yet' people={waiting} /> : null}
      </div>
    </section>
  );
}
