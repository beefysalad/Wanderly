import type { Group, Trip, TripAnswerValue } from "@/src/shared/types";
import { groupPeople } from "./groupPeople";
import { dayStart } from "./tripDates";
import type { AvatarPerson } from "./UserAvatar";

interface Entry {
  person: AvatarPerson;
  answer?: TripAnswerValue;
}

/** Every current member with what they answered, if they did. A member's key is their email. */
function memberEntries(trip: Trip, group: Group): Entry[] {
  const answers = new Map((trip.answers ?? []).map(({ userId, answer }) => [userId, answer]));
  return groupPeople(group).map((person) => {
    const userId = group.memberIds?.[person.key];
    return { person, answer: userId ? answers.get(userId) : undefined };
  });
}

/** People who answered and have left since. They count once the trip has started: they may well have gone. */
function formerEntries(trip: Trip, group: Group, today: Date): Entry[] {
  if (!trip.startDate || dayStart(trip.startDate) > dayStart(today)) return [];
  const members = new Set(Object.values(group.memberIds ?? {}));
  return (trip.answers ?? [])
    .filter(({ userId }) => !userId || !members.has(userId))
    .map(({ userId, name, imageUrl, answer }, index) => ({
      person: { key: userId ?? `former-${index}-${name}`, name, imageUrl },
      answer,
    }));
}

const saying = (entries: Entry[], answer?: TripAnswerValue) =>
  entries.filter((entry) => entry.answer === answer).map(({ person }) => person);

const notRefusing = (entries: Entry[]) => entries.filter(({ answer }) => answer !== "no").map(({ person }) => person);

/** Who a trip is with: the ones going or, while nobody is, every member who hasn't said they can't. Can be nobody. */
export function tripPeople(trip: Trip, group: Group, today = new Date()): AvatarPerson[] {
  const members = memberEntries(trip, group);
  const going = saying([...members, ...formerEntries(trip, group, today)], "going");
  return going.length > 0 ? going : notRefusing(members);
}

/** The same among the current members only, as emails: who a new expense is split between at first. */
export function tripMemberEmails(trip: Trip, group: Group): string[] {
  const members = memberEntries(trip, group);
  const going = saying(members, "going");
  return (going.length > 0 ? going : notRefusing(members)).map(({ key }) => key);
}

/** Everyone sorted by their answer; `waiting` are the members who haven't given one. */
export function answerGroups(trip: Trip, group: Group, today = new Date()) {
  const members = memberEntries(trip, group);
  const all = [...members, ...formerEntries(trip, group, today)];
  return {
    going: saying(all, "going"),
    maybe: saying(all, "maybe"),
    no: saying(all, "no"),
    waiting: saying(members),
  };
}
