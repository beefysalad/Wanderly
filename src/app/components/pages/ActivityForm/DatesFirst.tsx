import { useRouter } from "next/navigation";
import { StateCard } from "../../shared/AppShell/StateCard";
import type { Back } from "../../shared/Kit/TopBar";

/** In place of the activity form while the trip has no dates, and so no day to put an activity on. */
export function DatesFirst({ tripHref, back }: { tripHref: string; back: Back }) {
  const router = useRouter();
  return (
    <StateCard
      back={back}
      title='Pick the dates first'
      body="An activity goes on one of the trip's days, and this trip has none yet."
      actionLabel='Set the dates'
      onAction={() => router.push(`${tripHref}/edit`)}
    />
  );
}
