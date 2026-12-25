import { describe, expect, it } from "vitest";
import { assertTripOpen, tripEnded, tripStarted } from "./tripClock";

// Stored like the app saves them: the picked day at UTC midnight.
const day = new Date("2027-02-12T00:00:00.000Z");

describe("tripStarted", () => {
  it("turns true 14 hours before the stored day, when that day begins somewhere", () => {
    expect(tripStarted(day, new Date("2027-02-11T09:59:59.999Z"))).toBe(false);
    expect(tripStarted(day, new Date("2027-02-11T10:00:00.000Z"))).toBe(true);
    expect(tripStarted(day, new Date("2027-02-13T00:00:00.000Z"))).toBe(true);
    expect(tripStarted(null, new Date())).toBe(false);
  });
});

describe("tripEnded", () => {
  it("turns true 36 hours after the stored day, when that day is over everywhere", () => {
    expect(tripEnded(day, new Date("2027-02-13T11:59:59.999Z"))).toBe(false);
    expect(tripEnded(day, new Date("2027-02-13T12:00:00.000Z"))).toBe(true);
    expect(tripEnded(null, new Date())).toBe(false);
  });
});

it("counts from the picked day when a stored date has a time", () => {
  const evening = new Date("2027-02-12T18:00:00.000Z");
  expect(tripStarted(evening, new Date("2027-02-11T10:00:00.000Z"))).toBe(true);
  expect(tripEnded(evening, new Date("2027-02-13T12:00:00.000Z"))).toBe(true);
});

describe("assertTripOpen", () => {
  it("refuses changes to a cancelled or finished trip", () => {
    const later = new Date("2027-03-01");
    expect(() => assertTripOpen({ status: "cancelled", endDate: null }, later)).toThrow("This trip is cancelled");
    expect(() => assertTripOpen({ status: "planning", endDate: day }, later)).toThrow("This trip is over");
    expect(() => assertTripOpen({ status: "finalized", endDate: day }, day)).not.toThrow();
    expect(() => assertTripOpen({ status: "planning", endDate: null }, later)).not.toThrow();
  });
});
