"use client";

import Link from "next/link";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroup } from "@/src/hooks/useGroups";
import { formatPeso } from "@/src/lib/utils/money";
import { formatTime12Hour } from "@/src/lib/utils/time";
import { MoneyField } from "../../shared/Cards/MoneyField";
import { cssVars } from "../../shared/Kit/cssVars";
import { useShellUser } from "../../shared/AppShell/useShellUser";
import type { TripWithGroup } from "../../shared/tripDates";
import { calculateUnsettledStats, partitionExpenses } from "../Expenses/expenseStats";
import { firstPlan } from "./firstPlan";

/** What you owe and are owed on the next trip, and the first thing planned. */
export function NextTripFields({ trip }: { trip: TripWithGroup }) {
  const { email } = useShellUser();
  const expenses = useExpenses(trip.id).data?.expenses ?? [];
  const { youOwe, youAreOwed } = calculateUnsettledStats(partitionExpenses(expenses, email).unsettled, email);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  // The groups list has no activities, only the group's own page data does.
  const detail = useGroup(trip.groupId).data?.group?.trips?.find(({ id }) => id === trip.id);
  const plan = firstPlan(detail?.activities ?? []);

  const href = `/group/${trip.groupId}/trip/${trip.id}`;
  const day = plan && new Date(plan.date).toLocaleDateString("en-US", { weekday: "long" });

  return (
    <div className='split2'>
      <MoneyField
        id={`owe:${trip.id}`}
        label='You owe'
        amount={youOwe}
        tone='f-orange'
        note={`of ${formatPeso(total)} spent so far`}
        href={`${href}?tab=expenses`}
        index={0}
      />
      <MoneyField
        id={`owed:${trip.id}`}
        label="You're owed"
        amount={youAreOwed}
        tone='f-paper'
        note={`from the ${trip.name} trip`}
        href={`${href}?tab=expenses`}
        index={1}
      />
      <Link
        className='field f-blue'
        href={plan ? `${href}/activities/${plan.id}` : detail ? `${href}/activities/add` : href}
        style={cssVars({ i: 2 })}
      >
        <span>First plan</span>
        <b className='sm'>{plan?.title ?? (detail ? "Nothing yet" : "…")}</b>
        <small>
          {plan
            ? `${day}${plan.startTime ? `, ${formatTime12Hour(plan.startTime)}` : ""}`
            : detail
              ? "Add the first one"
              : "Loading"}
        </small>
      </Link>
    </div>
  );
}
