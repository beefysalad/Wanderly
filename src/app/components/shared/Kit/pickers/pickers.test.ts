import { describe, expect, it } from "vitest";
import { addDays, dayForKey, dayValue, monthGrid, parseDay } from "./calendarGrid";
import { joinTime, splitTime, stepTime, withTimePart } from "./timeParts";

describe("calendarGrid", () => {
  it("reads and writes a day without shifting it", () => {
    expect(dayValue(parseDay("2026-12-24")!)).toBe("2026-12-24");
    expect(parseDay("")).toBeNull();
  });

  it("pads the month up to its first weekday", () => {
    const december = monthGrid(2026, 11);
    expect(december.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(december.at(-1)).toBe("2026-12-31");
  });

  it("moves across months", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(dayForKey("2026-03-03", "ArrowUp")).toBe("2026-02-24");
    expect(dayForKey("2026-03-03", "ArrowLeft", "2026-03-03")).toBeNull();
    expect(dayForKey("2026-03-03", "Enter")).toBeNull();
  });
});

describe("timeParts", () => {
  it.each([
    ["00:05", { hour: 12, minute: 5, period: "AM" }],
    ["12:00", { hour: 12, minute: 0, period: "PM" }],
    ["19:13", { hour: 7, minute: 13, period: "PM" }],
  ] as const)("splits and joins %s", (value, parts) => {
    expect(splitTime(value)).toEqual(parts);
    expect(joinTime(parts)).toBe(value);
  });

  it("guesses morning or afternoon for a first hour, then keeps what was chosen", () => {
    expect(withTimePart("", { hour: 8 })).toBe("08:00");
    expect(withTimePart("", { hour: 3 })).toBe("15:00");
    expect(withTimePart("15:30", { hour: 4 })).toBe("16:30");
    expect(withTimePart("15:30", { period: "AM" })).toBe("03:30");
  });

  it("steps over midnight", () => {
    expect(stepTime("23:59", 1)).toBe("00:00");
    expect(stepTime("00:00", -1)).toBe("23:59");
    expect(stepTime("", 1)).toBe("");
  });
});
