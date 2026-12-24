import { describe, expect, it } from "vitest";
import { expensePayload } from "./expensePayload";

const values = {
  paidBy: "ann@x.com",
  amount: "100",
  description: "Dinner",
  date: "2026-12-25",
  splitWith: ["ann@x.com"],
  category: "food",
  paymentMethod: "gcash",
  accountName: "Ann",
  accountNumber: "0917",
  qrImage: "https://img.test/qr/a.jpg",
} as Parameters<typeof expensePayload>[0];

describe("expensePayload", () => {
  it("sends the expense with a numeric amount and a full date", () => {
    expect(expensePayload(values)).toMatchObject({
      amount: 100,
      date: "2026-12-25T00:00:00.000Z",
      paymentMethod: "gcash",
      qrImage: "https://img.test/qr/a.jpg",
    });
  });

  it("says that a QR code was removed: a missing field would leave the old one showing", () => {
    expect(JSON.parse(JSON.stringify(expensePayload({ ...values, qrImage: "" }))).qrImage).toBe("");
  });
});
