import { expect, it } from "vitest";
import { changedDates } from "./changedDates";

const undated = { tripName: "Siargao", location: "", undecided: true, startDate: "", endDate: "" };
const dated = { ...undated, undecided: false, startDate: "2027-02-12", endDate: "2027-02-14" };

it("sends no dates when only the name changed, so dates someone else just set stay", () => {
  expect(changedDates({ ...undated, tripName: "Batanes" }, undated)).toEqual({});
  expect(changedDates({ ...dated, tripName: "Batanes" }, dated)).toEqual({});
});

it("sends no dates when some were tried and the trip went back to undecided", () => {
  expect(changedDates({ ...dated, undecided: true }, undated)).toEqual({});
});

it("sends both dates when either changed", () => {
  expect(changedDates({ ...dated, endDate: "2027-02-15" }, dated)).toEqual({ startDate: "2027-02-12", endDate: "2027-02-15" });
  expect(changedDates(dated, undated)).toEqual({ startDate: "2027-02-12", endDate: "2027-02-14" });
});

it("clears both when the dates became undecided", () => {
  expect(changedDates({ ...dated, undecided: true }, dated)).toEqual({ startDate: null, endDate: null });
});
