"use client";

import { Share } from "lucide-react";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useTripIdeas } from "@/src/hooks/useTripIdeas";
import { formatPeso } from "@/src/lib/utils/money";
import { Bar } from "../../../shared/Kit/Bar";
import { Btn } from "../../../shared/Kit/Button";
import { cssVars } from "../../../shared/Kit/cssVars";
import { StateMessage } from "../../../shared/StateMessage";
import { blockingQuery } from "../../../shared/StateMessage/loadError";
import type { Dated } from "../../../shared/tripDates";
import { RecapSheet } from "../recapImage/RecapSheet";
import { useRecapImage } from "../recapImage/useRecapImage";
import type { OverviewProps } from "./Overview";
import { RecapCard } from "./RecapCard";
import { recapStats } from "./recapStats";

/** The trip is over: what it came to, who paid, the idea people liked most, and what is still owed. */
export function Recap({ trip, group, view, actions }: OverviewProps & { trip: Dated }) {
  const expensesQuery = useExpenses(trip.id);
  const { data: ideasData } = useTripIdeas(trip.id, actions ? "member" : "guest");
  const failed = blockingQuery(expensesQuery);
  const stats = recapStats(trip, group, expensesQuery.data?.expenses ?? []);
  const image = useRecapImage(trip, group, stats);
  const [topIdea] = ideasData?.ideas ?? [];
  const { payers, paymentsLeft } = stats;

  return (
    <>
      <RecapCard trip={trip} group={group} now={view.now} stats={stats} loading={expensesQuery.isLoading} />
      {actions && expensesQuery.data ? (
        <>
          <Btn icon={Share} onClick={image.show}>
            Share the recap
          </Btn>
          <RecapSheet image={image} hasMoney={stats.total > 0} />
        </>
      ) : null}
      {failed ? (
        <StateMessage
          variant='error'
          query={failed}
          what='the expenses'
          signInHref={actions ? undefined : "/guest/join"}
        />
      ) : null}
      {payers.length > 0 ? (
        <section className='sec'>
          <h2>Who paid</h2>
          <div className='bars'>
            {payers.map(({ name, amount }, index) => (
              <div key={index} style={cssVars({ i: index })}>
                <span>{name}</span>
                <b>{formatPeso(amount)}</b>
                <Bar id={`payer:${trip.id}:${index}`} share={amount / payers[0].amount} color='#fbbf24' />
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {topIdea?.votes || payers.length > 0 ? (
        <div className='split2 g recapend'>
          {topIdea?.votes ? (
            <div className='field f-deep' style={cssVars({ i: 0 })}>
              <span>Top idea</span>
              <b className='sm'>{topIdea.title}</b>
              <small>{topIdea.votes === 1 ? "1 vote" : `${topIdea.votes} votes`}</small>
            </div>
          ) : null}
          {payers.length > 0 ? (
            <button
              type='button'
              className='field f-amber'
              style={cssVars({ i: 1 })}
              onClick={() => view.changeTab("expenses")}
            >
              <span>Settling up</span>
              <b className='sm'>{paymentsLeft > 0 ? `${paymentsLeft} left` : "All settled"}</b>
              <small>{paymentsLeft > 0 ? "Payments to finish" : "Nobody owes anything"}</small>
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
