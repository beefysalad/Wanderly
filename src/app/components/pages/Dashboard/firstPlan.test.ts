import { describe, expect, it } from "vitest";
import type { Activity } from "@/src/shared/types";
import { firstPlan } from "./firstPlan";

const activity = (id: string, date: string, startTime?: string, done = false): Activity => ({
  id,
  date,
  startTime,
  done,
  title: id,
});

describe("firstPlan", () => {
  it("is the earliest activity that isn't done", () => {
    const plan = firstPlan([
      activity("later", "2026-10-09T00:00:00", "08:00"),
      activity("done", "2026-10-08T00:00:00", "06:00", true),
      activity("untimed", "2026-10-08T00:00:00"),
      activity("first", "2026-10-08T00:00:00", "09:30"),
    ]);
    expect(plan?.id).toBe("first");
  });

  it("is undefined when there is nothing left to do", () => {
    expect(firstPlan([])).toBeUndefined();
    expect(firstPlan([activity("done", "2026-10-08T00:00:00", "06:00", true)])).toBeUndefined();
  });
});
