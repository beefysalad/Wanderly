import { cssVars } from "../../../shared/Kit/cssVars";
import { answerGroups } from "../../../shared/tripPeople";
import { daysPlanned } from "../../../shared/tripStage";
import { DayView } from "../components/DayView";
import { IdeaList } from "./IdeaList";
import { listNames } from "./names";
import type { OverviewProps } from "./Overview";
import { WhosIn } from "./WhosIn";

/** The trip is on: how many are going, and the plan day by day. */
export function LockedIn({ trip, group, view, days, me, actions }: OverviewProps) {
  const { going, no, waiting } = answerGroups(trip, group, view.now);
  const plans = daysPlanned(trip);
  const note = () => {
    if (no.length > 0) return `${listNames(no.map(({ name }) => name), 2)} can't make it`;
    if (waiting.length > 0) return `${waiting.length} still to answer`;
    return "Everyone has answered";
  };

  return (
    <>
      <div className='split2 g'>
        <div className='field f-amber' style={cssVars({ i: 0 })}>
          <span>Going</span>
          <b>{going.length}</b>
          <small>{note()}</small>
        </div>
        {plans ? (
          <div className='field f-deep' style={cssVars({ i: 1 })}>
            <span>Days with plans</span>
            <b>
              {plans.planned} of {plans.total}
            </b>
            <small>{plans.planned < plans.total ? "Free days are fine" : "All filled"}</small>
          </div>
        ) : null}
      </div>
      {days ? (
        <section className='sec'>
          <h2>The plan</h2>
          <DayView {...days} />
        </section>
      ) : null}
      <IdeaList trip={trip} group={group} title='Ideas still open' openOnly me={actions && me} />
      <WhosIn trip={trip} group={group} now={view.now} title="Who's going" me={actions && me} />
      {actions ? (
        <button type='button' className='lnk' disabled={actions.isChangingStage} onClick={actions.reopen}>
          Open it up again
        </button>
      ) : null}
    </>
  );
}
