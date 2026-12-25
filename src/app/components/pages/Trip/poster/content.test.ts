import { describe, expect, it } from "vitest";
import type { Activity, Trip } from "@/src/shared/types";
import type { Dated } from "../../../shared/tripDates";
import { posterContent } from "./content";

const today = new Date(2027, 0, 20);
const on = (month: number, day: number) => new Date(2027, month - 1, day, 12).toISOString();

const activity = (fields: Partial<Activity>) =>
  ({ id: "a", title: "Island hopping", date: on(2, 11), done: false, ...fields }) as Activity;

const trip = (activities: Activity[], fields: Partial<Trip> = {}) =>
  ({ name: "Siargao", location: "General Luna", startDate: on(2, 11), endDate: on(2, 12), activities, ...fields }) as Dated;

const firstPlan = (fields: Partial<Activity>) =>
  posterContent(trip([activity(fields)]), "Barkada", today).days[0].plans[0];

describe("posterContent", () => {
  it("names the trip, its dates and place, and the group", () => {
    expect(posterContent(trip([]), "Barkada", today)).toMatchObject({
      name: "Siargao",
      when: "Feb 11 to 12, General Luna",
      groupName: "Barkada",
    });
    expect(posterContent(trip([], { location: undefined }), "Barkada", today).when).toBe("Feb 11 to 12");
  });

  it("keeps a free day", () => {
    const { days } = posterContent(trip([activity({})]), "Barkada", today);
    expect(days.map(({ day, weekday, plans }) => [day, weekday, plans.length])).toEqual([
      ["11", "Thu", 1],
      ["12", "Fri", 0],
    ]);
  });

  it("keeps plans outside the trip's dates, each day once and in order", () => {
    const plans = [
      activity({ date: on(2, 14) }),
      activity({ date: on(2, 9) }),
      activity({ date: on(2, 14), title: "Surfing" }),
    ];
    const { days } = posterContent(trip(plans), "Barkada", today);
    expect(days.map(({ day, plans }) => [day, plans.length])).toEqual([["9", 1], ["11", 0], ["12", 0], ["14", 2]]);
  });

  it("adds the month to each day only when the trip crosses into another one", () => {
    const across = posterContent(trip([], { startDate: on(2, 28), endDate: on(3, 1) }), "Barkada", today);
    expect(across.days.map(({ day, month }) => [day, month])).toEqual([["28", "Feb"], ["1", "Mar"]]);
    expect(posterContent(trip([]), "Barkada", today).days[0].month).toBeUndefined();
  });
});

describe("a plan", () => {
  it("puts the place, route, transport, pickup and notes in one text", () => {
    expect(
      firstPlan({
        startTime: "09:00",
        endTime: "15:00",
        location: "General Luna port",
        pickupLocation: "Hostel",
        dropoffLocation: "Port",
        transportationMode: "car",
        pickupTime: "08:30",
        notes: "Bring cash.\nAnd a dry bag",
      }),
    ).toEqual({
      time: "9:00 AM to 3:00 PM",
      title: "Island hopping",
      detail: "General Luna port. Hostel to Port. By car. Pickup 8:30 AM. Bring cash. And a dry bag",
    });
  });

  it("leaves out what isn't filled in", () => {
    expect(firstPlan({})).toEqual({ time: "Any time", title: "Island hopping", detail: "" });
    expect(firstPlan({ location: "  ", dropoffLocation: "Sayak" }).detail).toBe("To Sayak");
    expect(firstPlan({ pickupLocation: "Hostel" }).detail).toBe("From Hostel");
  });

  it("words each way of travelling, and skips the vague one", () => {
    const modes = ["plane", "walking", "commute", "other"];
    expect(modes.map((transportationMode) => firstPlan({ transportationMode }).detail)).toEqual([
      "By plane",
      "On foot",
      "Commute",
      "",
    ]);
  });

  it("writes AM or PM once when both times share it", () => {
    expect(firstPlan({ startTime: "14:00", endTime: "15:00" }).time).toBe("2:00 to 3:00 PM");
  });

  it("leads with the pickup when that is the only time, without repeating it", () => {
    expect(firstPlan({ pickupTime: "16:30" })).toMatchObject({ time: "Pickup 4:30 PM", detail: "" });
  });
});
