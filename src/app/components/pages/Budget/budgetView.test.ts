import { describe, expect, it } from "vitest";
import type { Budget, Expense } from "@/src/shared/types";
import { budgetGauges } from "./budgetView";

const item = (amount: number, isBooked: boolean): Budget => ({
  id: "b",
  tripId: "t",
  amount,
  isBooked,
  createdAt: "",
  updatedAt: "",
});
const expense = (amount: number) => ({ amount }) as Expense;

describe("budgetGauges", () => {
  it("totals planned, booked and spent as shares of the plan", () => {
    const { gauges, left } = budgetGauges([item(1000, true), item(3000, false)], [expense(1000)]);
    expect(gauges.map(({ label, amount, share }) => [label, amount, share])).toEqual([
      ["Planned", 4000, 1],
      ["Booked", 1000, 0.25],
      ["Spent", 1000, 0.25],
    ]);
    expect(left).toBe(3000);
  });

  it("turns red, fills the bar and goes negative when more was spent than planned", () => {
    const { gauges, left } = budgetGauges([item(1000, false)], [expense(1500)]);
    expect(gauges[2]).toMatchObject({ share: 1, color: "#f87171" });
    expect(left).toBe(-500);
  });

  it("has empty bars without a plan", () => {
    expect(budgetGauges([], [expense(500)]).gauges.map(({ share }) => share)).toEqual([0, 0, 0]);
  });
});
