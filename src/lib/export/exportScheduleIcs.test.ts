import { describe, expect, it, vi } from "vitest";
import type { Activity, Trip } from "@/src/shared/types";

vi.mock("@/src/lib/auth/get-token", () => ({ getToken: vi.fn() }));
const { buildScheduleIcs } = await import("./exportScheduleIcs");

const trip = { id: "t1", name: "Kyoto, Autumn", location: "Kyoto; Japan" } as Trip;
const date = new Date(2026, 9, 5, 12).toISOString();
const build = (activity: object) =>
  buildScheduleIcs({ trip, activities: [{ id: "a1", title: "Walk", date, ...activity } as unknown as Activity] });

describe("buildScheduleIcs", () => {
  it("escapes text and uses CRLF line endings", () => {
    const lines = build({ notes: "one\ntwo" }).split("\r\n");

    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines.at(-1)).toBe("END:VCALENDAR");
    expect(lines).toContain("X-WR-CALNAME:Kyoto\\, Autumn");
    expect(lines).toContain("LOCATION:Kyoto\\; Japan");
    expect(lines).toContain("DESCRIPTION:one\\ntwo");
  });

  it("gives a timed activity one hour when it has no end", () => {
    const ics = build({ startTime: "09:30" });

    expect(ics).toContain("DTSTART:20261005T093000");
    expect(ics).toContain("DTEND:20261005T103000");
  });

  it("makes an untimed activity an all-day event", () => {
    expect(build({})).toContain("DTSTART;VALUE=DATE:20261005");
  });

  it("names flight details differently from other transport", () => {
    const pickup = { pickupTime: "08:00", pickupLocation: "Gate 4" };

    expect(build({ ...pickup, transportationMode: "plane" })).toContain("Departure Airport: Gate 4");
    expect(build({ ...pickup, transportationMode: "bus" })).toContain("Pickup Location: Gate 4");
  });
});
