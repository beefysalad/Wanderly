import type { Budget, Expense } from "@/src/shared/types";

export interface Gauge {
  label: string;
  amount: number;
  /** How full its bar is, 0 to 1. */
  share: number;
  color: string;
}

/** Planned, booked and spent for a trip, each as a share of what was planned, and what is left of the plan. */
export function budgetGauges(budgets: Budget[], expenses: Expense[]): { gauges: Gauge[]; left: number } {
  const sum = (items: { amount: number }[]) => items.reduce((total, { amount }) => total + Number(amount), 0);
  const planned = sum(budgets);
  const booked = sum(budgets.filter((budget) => budget.isBooked));
  const spent = sum(expenses);
  const share = (amount: number) => (planned > 0 ? Math.min(amount / planned, 1) : 0);

  return {
    gauges: [
      { label: "Planned", amount: planned, share: share(planned), color: "#f8fafc" },
      { label: "Booked", amount: booked, share: share(booked), color: "#38bdf8" },
      { label: "Spent", amount: spent, share: share(spent), color: spent > planned ? "#f87171" : "#fbbf24" },
    ],
    left: planned - spent,
  };
}
