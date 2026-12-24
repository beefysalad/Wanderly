import { describe, expect, it } from "vitest";
import type { Activity } from "@/src/shared/types";
import { groupActivitiesByDate, parseDateKey, toLocalDateKey } from "./scheduleDays";

const activity = (title: string, date: Date, startTime?: string) =>
  ({ id: title, title, date: date.toISOString(), startTime }) as unknown as Activity;

describe("groupActivitiesByDate", () => {
  it("groups by local day and sorts by time, then title, with untimed activities last", () => {
    const first = new Date(2026, 0, 5, 12);
    const second = new Date(2026, 0, 6, 12);
    const grouped = groupActivitiesByDate([
      activity("Untimed", first),
      activity("Late", first, "18:00"),
      activity("B", first, "09:30"),
      activity("A", first, "09:30"),
      activity("Next day", second, "08:00"),
    ]);

    expect(Object.keys(grouped)).toEqual(["2026-01-05", "2026-01-06"]);
    expect(grouped["2026-01-05"].map((a) => a.title)).toEqual(["A", "B", "Late", "Untimed"]);
  });
});

describe("date keys", () => {
  it("round-trip through the same local day", () => {
    expect(toLocalDateKey(parseDateKey("2026-02-28"))).toBe("2026-02-28");
  });
});
