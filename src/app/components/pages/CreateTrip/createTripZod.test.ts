import { describe, expect, it } from "vitest";
import { tripDetailsSchema, tripFormDates } from "./createTripZod";

const values = { tripName: "Siargao", location: "", undecided: false, startDate: "2027-02-12", endDate: "2027-02-16" };
const problems = (changes: Partial<typeof values>) =>
  tripDetailsSchema.safeParse({ ...values, ...changes }).error?.issues.map(({ message }) => message) ?? [];

describe("tripDetailsSchema", () => {
  it("needs both dates, in order, once dates are picked", () => {
    expect(problems({})).toEqual([]);
    expect(problems({ startDate: "", endDate: "" })).toEqual(["Start date is required", "End date is required"]);
    expect(problems({ startDate: "2027-02-20" })).toEqual(["Start date must be before end date"]);
  });

  it("ignores the date fields while the dates are undecided", () => {
    expect(problems({ undecided: true, startDate: "", endDate: "" })).toEqual([]);
    expect(problems({ undecided: true, startDate: "2027-02-20" })).toEqual([]);
  });
});

describe("tripFormDates", () => {
  it("saves both dates or clears both", () => {
    expect(tripFormDates(values)).toEqual({ startDate: "2027-02-12", endDate: "2027-02-16" });
    expect(tripFormDates({ ...values, undecided: true })).toEqual({ startDate: null, endDate: null });
  });
});
