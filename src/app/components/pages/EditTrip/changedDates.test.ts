import { expect, it } from "vitest";
import { changedDates } from "./changedDates";

const values = { tripName: "Siargao", location: "", undecided: true, startDate: "", endDate: "" };

it("sends no dates when only the name changed, so dates someone else just set stay", () => {
  expect(changedDates(values, {})).toEqual({});
});

it("sends both dates when either changed", () => {
  const dated = { ...values, undecided: false, startDate: "2027-02-12", endDate: "2027-02-15" };
  expect(changedDates(dated, { endDate: true })).toEqual({ startDate: "2027-02-12", endDate: "2027-02-15" });
});

it("clears both when the dates became undecided", () => {
  expect(changedDates(values, { undecided: true })).toEqual({ startDate: null, endDate: null });
});
