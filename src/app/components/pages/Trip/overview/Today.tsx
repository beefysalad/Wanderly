import { Plus } from "lucide-react";
import Link from "next/link";
import { ActivityItem, TickButton } from "../components/ActivityItem";
import { activitiesOn, overlappingActivityIds } from "../tripView";
import { NowCards } from "./NowCards";
import { nowNext } from "./nowNext";
import type { OverviewProps } from "./Overview";
import { SpendFields } from "./SpendFields";
import { WhosIn } from "./WhosIn";

/** The trip is happening: what's on, what's next, what today has cost, and the rest of the day. */
export function Today({ trip, group, view, days, me, actions }: OverviewProps) {
  if (!days) return null;
  const { activities, activityHref, onToggleDone, addHref } = days;
  const plans = activitiesOn(activities, view.now);
  const clashing = overlappingActivityIds(plans);

  return (
    <>
      <NowCards
        {...nowNext(plans, view.now)}
        hasPlans={plans.length > 0}
        activityHref={activityHref}
        onDone={onToggleDone}
      />
      <SpendFields trip={trip} group={group} now={view.now} canAdd={!!actions} />
      {plans.length > 0 || addHref ? (
        <section className='sec'>
          <h2>All of today</h2>
          {plans.length > 0 ? (
            <ol className='acts'>
              {plans.map((plan, index) => (
                <ActivityItem
                  key={plan.id}
                  activity={plan}
                  index={index}
                  href={activityHref(plan)}
                  overlaps={clashing.has(plan.id)}
                  lead={<TickButton activity={plan} onToggle={onToggleDone} />}
                />
              ))}
            </ol>
          ) : null}
          {addHref ? (
            <Link className='addrow' href={addHref(view.now)}>
              <Plus className='ic' />
              Add to today
            </Link>
          ) : null}
        </section>
      ) : null}
      <WhosIn trip={trip} group={group} now={view.now} title="Who's here" me={actions && me} />
    </>
  );
}
