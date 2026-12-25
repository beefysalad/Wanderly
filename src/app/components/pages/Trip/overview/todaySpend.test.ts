import { expect, it } from "vitest";
import type { Expense } from "@/src/shared/types";
import { spentOn } from "./todaySpend";

const expense = (amount: number, date: string) => ({ amount, date }) as Expense;

it("adds up the day that was picked, in centavos", () => {
  const expenses = [
    expense(0.1, "2027-02-12T00:00:00.000Z"),
    expense(0.2, "2027-02-12T00:00:00.000Z"),
    expense(500, "2027-02-11T00:00:00.000Z"),
  ];
  expect(spentOn(expenses, "2027-02-12")).toBe(0.3);
  expect(spentOn(expenses, "2027-02-13")).toBe(0);
});
