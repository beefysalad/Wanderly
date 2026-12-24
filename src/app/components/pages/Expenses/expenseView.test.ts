import { describe, expect, it } from "vitest";
import type { Expense, Group } from "@/src/shared/types";
import { categoryKey, expenseStatusLine, payerIdentity, spendingByCategory } from "./expenseView";

const me = "me@x.com";
// ₱100 split three ways, paid by MJ, as the API returns it: the leftover centavo sits on the payer.
const exp = (over: Partial<Expense>): Expense => ({
  id: "e",
  groupId: "g",
  tripId: "t",
  paidBy: "mj@x.com",
  amount: 100,
  description: "d",
  date: "",
  splits: [
    { member: me, shareAmount: 33.33 },
    { member: "mj@x.com", shareAmount: 33.34 },
    { member: "rc@x.com", shareAmount: 33.33 },
  ],
  paidMembers: [],
  pendingPayments: [],
  ...over,
});
// The same ₱100, paid by me.
const paidByMe = (over: Partial<Expense> = {}) =>
  exp({
    paidBy: me,
    splits: [
      { member: me, shareAmount: 33.34 },
      { member: "mj@x.com", shareAmount: 33.33 },
      { member: "rc@x.com", shareAmount: 33.33 },
    ],
    ...over,
  });

describe("categoryKey", () => {
  it("accepts any case, the transportation alias, and falls back to other", () => {
    expect(categoryKey("Food")).toBe("food");
    expect(categoryKey("transportation")).toBe("transport");
    expect(categoryKey("Accommodation")).toBe("accommodation");
    expect(categoryKey(undefined)).toBe("other");
    expect(categoryKey("weird")).toBe("other");
  });
});

describe("expenseStatusLine", () => {
  it("says what you owe, to the centavo, when you're in the split and haven't paid", () => {
    expect(expenseStatusLine(exp({}), me, "MJ")).toEqual({ text: "You owe ₱33.33", tone: "due" });
  });

  it("shows waiting, paid and not-in-split", () => {
    const others = [
      { member: "mj@x.com", shareAmount: 50 },
      { member: "rc@x.com", shareAmount: 50 },
    ];
    expect(expenseStatusLine(exp({ pendingPayments: [me] }), me, "MJ").text).toBe("Waiting on MJ");
    expect(expenseStatusLine(exp({ paidMembers: [me] }), me, "MJ").text).toBe("You paid");
    expect(expenseStatusLine(exp({ splits: others }), me, "MJ").text).toBe("Not in split");
  });

  it("tells the payer, and a guest, how many have paid", () => {
    expect(expenseStatusLine(paidByMe(), me, "You").text).toBe("1 of 3 in");
    expect(expenseStatusLine(paidByMe({ paidMembers: ["mj@x.com"] }), me, "You").text).toBe("2 of 3 in");
    expect(expenseStatusLine(exp({}), "", "MJ").text).toBe("1 of 3 in");
  });

  it("is settled for everyone once all are in, or when nobody shares it", () => {
    const settled = { text: "Settled", tone: "ok" };
    expect(expenseStatusLine(paidByMe({ paidMembers: ["mj@x.com", "rc@x.com"] }), me, "You")).toEqual(settled);
    expect(expenseStatusLine(paidByMe({ splits: [] }), me, "You")).toEqual(settled);
  });
});

describe("spendingByCategory", () => {
  it("totals per category, biggest first, with shares and relative bar lengths", () => {
    const rows = spendingByCategory([
      exp({ category: "food", amount: 1000 }),
      exp({ category: "Food", amount: 500 }),
      exp({ category: "transport", amount: 500 }),
    ]);
    expect(rows.map((r) => r.key)).toEqual(["food", "transport"]);
    expect(rows[0]).toMatchObject({ amount: 1500, percent: 75, relative: 100 });
    expect(rows[1]).toMatchObject({ amount: 500, percent: 25 });
    expect(rows[1].relative).toBeCloseTo(33.33, 1);
  });

  it("is empty with no expenses", () => {
    expect(spendingByCategory([])).toEqual([]);
  });
});

describe("payerIdentity", () => {
  const group = { memberNames: { "mj@x.com": "MJ Santos" }, memberMetadata: { "mj@x.com": { joinedAt: "", imageUrl: "u.png" } } } as unknown as Group;
  it("prefers the member's name and photo, says You for yourself, and copes with free-text payers", () => {
    expect(payerIdentity(group, "mj@x.com", me)).toMatchObject({ name: "MJ Santos", short: "MJ", imageUrl: "u.png", isYou: false });
    expect(payerIdentity(group, me, me)).toMatchObject({ short: "You", isYou: true });
    expect(payerIdentity(group, "Ate Joy", me).name).toBe("Ate Joy");
  });
});
