import { describe, expect, it } from "vitest";
import type { Group, Trip } from "@/src/shared/types";
import {
  allTrips,
  dayDiff,
  daysBetween,
  daysToGo,
  fullRange,
  hasDates,
  monthCells,
  nextTripLine,
  pastTrips,
  shortRange,
  tripLength,
  tripWhen,
  undatedTrips,
  upcomingTrips,
  type TripWithGroup,
} from "./tripDates";

const TODAY = new Date(2026, 8, 26); // Sat, Sep 26 2026

const trip = (id: string, start: [number, number, number], end: [number, number, number], extra: Partial<Trip> = {}) => ({
  id,
  groupId: "g1",
  name: id,
  startDate: new Date(start[0], start[1], start[2]).toISOString(),
  endDate: new Date(end[0], end[1], end[2]).toISOString(),
  activities: [],
  createdAt: "",
  ...extra,
});

const group = (trips: Trip[], colorScheme = "cyan"): Group => ({ id: "g1", name: "Paraluman", code: "ABC123", createdAt: "", colorScheme, trips });

const siargao = trip("siargao", [2026, 9, 8], [2026, 9, 12]);
const coron = trip("coron", [2026, 11, 28], [2026, 11, 31]);
const batangas = trip("batangas", [2026, 7, 1], [2026, 7, 3]);
const now = trip("now", [2026, 8, 24], [2026, 8, 28]);
const cancelled = trip("cancelled", [2026, 9, 1], [2026, 9, 2], { status: "cancelled" });
const all = allTrips([group([coron, siargao, batangas, now, cancelled])]);

describe("upcoming and past trips", () => {
  it("lists what is running or still ahead, soonest first, without cancelled trips", () => {
    expect(upcomingTrips(all, TODAY).map((t) => t.id)).toEqual(["now", "siargao", "coron"]);
  });

  it("lists finished trips, most recent first", () => {
    expect(pastTrips(all, TODAY).map((t) => t.id)).toEqual(["batangas"]);
  });

  it("attaches the group to each trip", () => {
    expect(all[0].group.name).toBe("Paraluman");
  });
});

describe("tripWhen and daysToGo", () => {
  it("counts down, then says which day it is", () => {
    expect(tripWhen(siargao, TODAY)).toBe("In 12 days");
    expect(tripWhen(trip("t", [2026, 8, 27], [2026, 8, 28]), TODAY)).toBe("Tomorrow");
    expect(tripWhen(now, TODAY)).toBe("Day 3 of 5");
  });

  it("says how long ago a trip ended", () => {
    const ended = (month: number, day: number, year = 2026) =>
      tripWhen(trip("t", [year, month, day], [year, month, day]), TODAY);
    expect(ended(8, 25)).toBe("1 day ago");
    expect(ended(8, 19)).toBe("1 week ago");
    expect(tripWhen(batangas, TODAY)).toBe("8 weeks ago");
    expect(ended(4, 26)).toBe("4 months ago");
    expect(ended(8, 1, 2024)).toBe("2 years ago");
  });

  it("gives the days left, and none once the trip has started", () => {
    expect(daysToGo(siargao, TODAY)).toBe(12);
    expect(daysToGo(now, TODAY)).toBe(0);
  });
});

describe("date formatting", () => {
  it("formats ranges within and across months, and single days", () => {
    expect(shortRange(siargao)).toBe("Oct 8 to 12");
    expect(shortRange(trip("x", [2026, 9, 30], [2026, 10, 2]))).toBe("Oct 30 to Nov 2");
    expect(shortRange(trip("x", [2026, 9, 30], [2026, 9, 30]))).toBe("Oct 30");
    expect(fullRange(siargao, TODAY)).toBe("Oct 8 to 12");
    expect(fullRange(siargao, new Date(2028, 0, 1))).toBe("Oct 8 to 12, 2026");
  });

  it("counts the first and last day", () => {
    expect(tripLength(siargao)).toBe(5);
    expect(dayDiff(TODAY, siargao.startDate as unknown as Date)).toBe(12);
  });
});

describe("monthCells", () => {
  const cells = monthCells(2026, 8, all, TODAY); // September 2026 starts on a Tuesday
  const day = (n: number) => cells.find((cell) => cell?.date.getDate() === n);

  it("pads to the first weekday and marks today", () => {
    expect(cells.filter((cell) => cell === null)).toHaveLength(2);
    expect(cells.filter((cell) => cell?.isToday)).toEqual([day(26)]);
  });

  it("gives each day its trip and marks the ends of the band", () => {
    expect(day(1)?.bands).toEqual([]);
    expect(day(24)?.bands).toMatchObject([{ starts: true, ends: false, trip: { id: "now" } }]);
    expect(day(26)?.bands).toMatchObject([{ starts: false, ends: false, trip: { id: "now" } }]);
    expect(day(28)?.bands).toMatchObject([{ starts: false, ends: true, trip: { id: "now" } }]);
  });

  describe("when trips overlap", () => {
    const first = trip("first", [2026, 8, 8], [2026, 8, 10]);
    const second = trip("second", [2026, 8, 9], [2026, 8, 11]);
    const third = trip("third", [2026, 8, 11], [2026, 8, 12]);
    const bandsOn = (n: number, trips: TripWithGroup[]) =>
      monthCells(2026, 8, trips, TODAY).find((cell) => cell?.date.getDate() === n)?.bands ?? [];
    const idsOn = (n: number, trips: TripWithGroup[]) => bandsOn(n, trips).map((band) => band.trip.id);

    it("shows every trip of a day, each keeping its place from day to day", () => {
      const trips = allTrips([group([third, second, first])]);
      expect([8, 9, 10, 11, 12].map((n) => idsOn(n, trips))).toEqual([
        ["first"],
        ["first", "second"],
        ["first", "second"],
        ["third", "second"],
        ["third"],
      ]);
      expect(bandsOn(10, trips)).toMatchObject([{ ends: true }, { ends: false }]);
    });

    it("lightens a trip on all its days when it overlaps one of the same colour", () => {
      const same = allTrips([group([first, second])]);
      expect([8, 9, 11].map((n) => bandsOn(n, same).map((band) => band.lighter))).toEqual([[false], [false, true], [true]]);

      const different = allTrips([group([first]), group([second], "purple")]);
      expect(bandsOn(9, different).map((band) => band.lighter)).toEqual([false, false]);
    });
  });
});

describe("nextTripLine", () => {
  it("names the soonest unfinished trip, or says there is none", () => {
    expect(nextTripLine([coron, siargao], TODAY)).toBe("siargao, in 12 days");
    expect(nextTripLine([batangas, cancelled], TODAY)).toBe("No trip coming up");
    expect(nextTripLine([], TODAY)).toBe("No trips yet");
  });
});

describe("daysBetween", () => {
  it("counts both ends", () => {
    expect(daysBetween("2026-10-08", "2026-10-12")).toBe(5);
    expect(daysBetween("2026-10-08", "2026-10-08")).toBe(1);
  });

  it("is null while a date is missing or they're the wrong way round", () => {
    expect(daysBetween("", "2026-10-12")).toBeNull();
    expect(daysBetween("2026-10-12", "2026-10-08")).toBeNull();
  });
});

describe("a trip without dates", () => {
  const [undated] = allTrips([group([{ ...siargao, id: "undated", startDate: undefined, endDate: undefined }])]);

  it("says so instead of showing a date", () => {
    expect(hasDates(undated)).toBe(false);
    expect(hasDates(siargao)).toBe(true);
    expect(tripWhen(undated, TODAY)).toBe("No dates yet");
    expect(shortRange(undated)).toBe("Dates to be decided");
    expect(fullRange(undated, TODAY)).toBe("Dates to be decided");
  });

  it("is neither upcoming nor past, and never on a calendar", () => {
    expect(upcomingTrips([undated], TODAY)).toEqual([]);
    expect(pastTrips([undated], TODAY)).toEqual([]);
    expect(nextTripLine([undated], TODAY)).toBe("No trip coming up");
    expect(monthCells(2026, 11, [undated], TODAY).every((cell) => !cell || cell.bands.length === 0)).toBe(true);
  });

  it("is listed by itself, newest first, unless cancelled", () => {
    const newer = { ...undated, id: "newer", createdAt: "2026-09-02T00:00:00.000Z" };
    const older = { ...undated, id: "older", createdAt: "2026-09-01T00:00:00.000Z" };
    const off = { ...undated, id: "off", status: "cancelled" as const };

    expect(undatedTrips([older, off, newer, ...all]).map(({ id }) => id)).toEqual(["newer", "older"]);
  });
});
