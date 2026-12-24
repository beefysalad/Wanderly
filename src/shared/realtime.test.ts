import { describe, expect, it } from "vitest";
import { realtimeEventSchema } from "./realtime";

const expense = { type: "expense:created", groupId: "g1", tripId: "t1", itemId: "e1", actorId: "u1" };

describe("realtimeEventSchema", () => {
  it("accepts an event made of ids", () => {
    expect(realtimeEventSchema.parse(expense)).toEqual(expense);
    expect(realtimeEventSchema.parse({ type: "notifications:changed" })).toEqual({ type: "notifications:changed" });
  });

  it("rejects any extra field, so a whole record can't be sent by accident", () => {
    for (const extra of [{ title: "Dinner" }, { amount: 100 }, { qrImage: "x" }, { paidBy: { email: "a@x.com" } }]) {
      expect(realtimeEventSchema.safeParse({ ...expense, ...extra }).success).toBe(false);
    }
  });

  it("rejects text in an id field, such as an email, a name or a bank account", () => {
    for (const actorId of ["alice@x.com", "Alice Cruz", "BDO 0012-3456-7890", ""]) {
      expect(realtimeEventSchema.safeParse({ ...expense, actorId }).success).toBe(false);
    }
  });
});
