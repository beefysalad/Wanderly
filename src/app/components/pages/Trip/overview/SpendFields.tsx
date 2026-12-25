"use client";

import Link from "next/link";
import { useState } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useExpenses } from "@/src/hooks/useExpenses";
import { formatPeso } from "@/src/lib/utils/money";
import type { Group, Trip } from "@/src/shared/types";
import { AnimatedNumber } from "../../../shared/Kit/AnimatedNumber";
import { cssVars } from "../../../shared/Kit/cssVars";
import { tripMemberEmails } from "../../../shared/tripPeople";
import { dayKey } from "../tripView";
import { QuickExpenseSheet } from "./QuickExpenseSheet";
import { spentOn } from "./todaySpend";

interface SpendFieldsProps {
  trip: Trip;
  group: Group;
  now: Date;
  /** Members can add what they paid for; guests only see the total. */
  canAdd: boolean;
}

/** What today has cost so far, and the quickest way to add to it. */
export function SpendFields({ trip, group, now, canAdd }: SpendFieldsProps) {
  const { data, isError } = useExpenses(trip.id);
  const { user } = useCurrentUser();
  const [adding, setAdding] = useState(false);

  const splitWith = tripMemberEmails(trip, group);
  const formHref = `/group/${group.id}/expenses/add?tripId=${trip.id}`;
  const email = user?.email;
  const add = (
    <>
      <span>Paid for something?</span>
      <b className='sm'>Add expense</b>
      <small>{splitWith.length > 0 ? `Split between ${splitWith.length}` : "Pick who shares it"}</small>
    </>
  );

  return (
    <div className='split2 g'>
      <div className='field f-deep' style={cssVars({ i: 0 })}>
        <span>Spent today</span>
        <b>
          {data ? (
            <AnimatedNumber
              id={`today:${trip.id}:${dayKey(now)}`}
              value={spentOn(data.expenses, dayKey(now))}
              format={formatPeso}
            />
          ) : (
            "…"
          )}
        </b>
        <small>{isError && !data ? "Couldn't load this" : "By everyone"}</small>
      </div>
      {!canAdd ? null : splitWith.length > 0 && email ? (
        <>
          <button
            type='button'
            className='field f-amber'
            aria-haspopup='dialog'
            style={cssVars({ i: 1 })}
            onClick={() => setAdding(true)}
          >
            {add}
          </button>
          <QuickExpenseSheet
            open={adding}
            onClose={() => setAdding(false)}
            tripId={trip.id}
            groupId={group.id}
            paidBy={email}
            splitWith={splitWith}
            moreHref={formHref}
          />
        </>
      ) : (
        <Link className='field f-amber' style={cssVars({ i: 1 })} href={formHref}>
          {add}
        </Link>
      )}
    </div>
  );
}
