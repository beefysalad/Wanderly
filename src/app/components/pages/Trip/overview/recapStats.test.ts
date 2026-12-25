import { describe, expect, it } from "vitest";
import type { Expense, Group, Trip } from "@/src/shared/types";
import type { Dated } from "../../../shared/tripDates";
import { recapStats } from "./recapStats";

const group = {
  memberEmails: ["ana@x.com", "ben@x.com", "cy@x.com"],
  memberNames: { "ana@x.com": "Ana", "ben@x.com": "Ben", "cy@x.com": "Cy" },
  memberIds: { "ana@x.com": "u1", "ben@x.com": "u2", "cy@x.com": "u3" },
} as unknown as Group;
const trip = (answers: Trip["answers"] = []) =>
  ({ id: "t1", startDate: "2020-02-11T00:00:00.000Z", endDate: "2020-02-15T00:00:00.000Z", answers }) as Dated;
const answer = (userId: string, answer: "going" | "no") => ({ userId, name: userId, answer });

const expense = (paidBy: string, amount: number, over: Partial<Expense> = {}) =>
  ({ paidBy, amount, splits: [], ...over }) as Expense;
const split = (...members: string[]) => members.map((member) => ({ member, shareAmount: 1 }));

describe("recapStats", () => {
  it("adds up days, people and money to the centavo", () => {
    const stats = recapStats(trip([answer("u1", "going"), answer("u2", "going")]), group, [
      expense("ana@x.com", 0.1),
      expense("ana@x.com", 0.2),
      expense("ben@x.com", 100),
    ]);
    expect(stats).toEqual({
      days: 5,
      people: 2,
      total: 100.3,
      average: 50.15,
      payers: [
        { name: "Ben", amount: 100 },
        { name: "Ana", amount: 0.3 },
      ],
      paymentsLeft: 0,
    });
  });

  it("counts every member when nobody answered", () => {
    expect(recapStats(trip(), group, []).people).toBe(3);
  });

  it("names guests and people who left, and never shows an email", () => {
    const { payers } = recapStats(trip(), group, [
      expense("Tito Boy", 30),
      expense("dee@x.com", 20, { createdBy: { id: "u4", name: "Dee", email: "dee@x.com" } }),
      expense("eli@x.com", 10),
      expense("Unknown", 5),
    ]);
    expect(payers.map(({ name }) => name)).toEqual(["Tito Boy", "Dee", "Former member", "Former member"]);
  });

  it("counts the shares nobody has confirmed as paid", () => {
    const { paymentsLeft } = recapStats(trip(), group, [
      expense("ana@x.com", 90, {
        splits: split("ana@x.com", "ben@x.com", "cy@x.com"),
        paidMembers: ["ben@x.com"],
        pendingPayments: ["cy@x.com"],
      }),
      expense("ana@x.com", 50),
    ]);
    expect(paymentsLeft).toBe(1);
  });

  it("doesn't count a share too small to be owed", () => {
    const splits = [
      { member: "ana@x.com", shareAmount: 0.01 },
      { member: "ben@x.com", shareAmount: 0 },
      { member: "cy@x.com", shareAmount: 0 },
    ];
    expect(recapStats(trip(), group, [expense("ana@x.com", 0.01, { splits })]).paymentsLeft).toBe(0);
  });

  it("has no average without spending, or without anyone who went", () => {
    expect(recapStats(trip(), group, [])).toMatchObject({ total: 0, average: null, payers: [], paymentsLeft: 0 });
    const nobody = trip([answer("u1", "no"), answer("u2", "no"), answer("u3", "no")]);
    expect(recapStats(nobody, group, [expense("ana@x.com", 90)])).toMatchObject({ people: 0, total: 90, average: null });
  });
});
