import type { Activity } from "@/src/shared/types";

/** How long a plan without an end is taken to last, unless the next one starts sooner. */
const OPEN_ENDED_MINUTES = 120;

type Timed = Activity & { startTime: string };

const minutes = (time: string) => {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
};

/** Its end, unless there is none or it is before the start (older rows). */
const knownEnd = ({ startTime, endTime }: Timed) => (endTime && endTime > startTime ? endTime : undefined);

export interface NowNext {
  now?: Activity;
  /** When `now` ends ("HH:mm"), if its plan says so. */
  until?: string;
  next?: Activity;
}

/** What is on and what comes after, from one day's plans. Plans that are ticked off or have no time are neither. */
export function nowNext(plans: Activity[], time: Date): NowNext {
  const current = time.getHours() * 60 + time.getMinutes();
  const timed = plans
    .filter((plan): plan is Timed => !!plan.startTime)
    .sort((a, b) => minutes(a.startTime) - minutes(b.startTime));

  const endOf = (plan: Timed) => {
    const end = knownEnd(plan);
    if (end) return minutes(end);
    const start = minutes(plan.startTime);
    const following = timed.find((other) => minutes(other.startTime) > start);
    return Math.min(start + OPEN_ENDED_MINUTES, following ? minutes(following.startTime) : Infinity);
  };

  const open = timed.filter((plan) => !plan.done);
  const now = open.findLast((plan) => minutes(plan.startTime) <= current && current < endOf(plan));
  return {
    now,
    until: now && knownEnd(now),
    next: open.find((plan) => minutes(plan.startTime) > current),
  };
}
