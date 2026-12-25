import { fromCents, toCents } from "@/src/lib/utils/money";
import type { Expense, Group } from "@/src/shared/types";
import { groupPeople } from "../../../shared/groupPeople";
import { tripLength, type Dated } from "../../../shared/tripDates";
import { tripPeople } from "../../../shared/tripPeople";

export interface RecapStats {
  days: number;
  people: number;
  total: number;
  /** Null when nothing was spent, or nobody counts as having gone. */
  average: number | null;
  /** Biggest first. */
  payers: { name: string; amount: number }[];
  /** Shares that aren't confirmed as paid back. */
  paymentsLeft: number;
}

const FORMER_MEMBER = "Former member";

/** Names for payers, who are given by email or, without an account, by name. Never an email. */
function payerNames(group: Group, expenses: Expense[]) {
  const names = new Map<string, string>();
  for (const { createdBy } of expenses) if (createdBy?.name) names.set(createdBy.email, createdBy.name);
  for (const { key, name } of groupPeople(group)) names.set(key, name.split("@")[0]);
  return (payer: string) => names.get(payer) ?? (payer.includes("@") || payer === "Unknown" ? FORMER_MEMBER : payer);
}

/** A finished trip in numbers. */
export function recapStats(trip: Dated, group: Group, expenses: Expense[]): RecapStats {
  const people = tripPeople(trip, group).length;
  const nameOf = payerNames(group, expenses);

  const paid = new Map<string, number>();
  for (const { paidBy, amount } of expenses) paid.set(paidBy, (paid.get(paidBy) ?? 0) + toCents(amount));
  const total = [...paid.values()].reduce((sum, cents) => sum + cents, 0);

  return {
    days: tripLength(trip),
    people,
    total: fromCents(total),
    average: total > 0 && people > 0 ? fromCents(Math.round(total / people)) : null,
    payers: [...paid]
      .sort(([, a], [, b]) => b - a)
      .map(([payer, cents]) => ({ name: nameOf(payer), amount: fromCents(cents) })),
    paymentsLeft: expenses.reduce(
      (left, { paidBy, paidMembers = [], splits }) =>
        left + splits.filter(({ member, shareAmount }) => shareAmount > 0 && member !== paidBy && !paidMembers.includes(member)).length,
      0,
    ),
  };
}
