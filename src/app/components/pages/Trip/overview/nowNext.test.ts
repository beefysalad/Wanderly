import { describe, expect, it } from "vitest";
import type { Activity } from "@/src/shared/types";
import { nowNext } from "./nowNext";

const plan = (id: string, startTime?: string, endTime?: string, done = false): Activity => ({
  id,
  title: id,
  date: "2027-02-12T00:00:00.000Z",
  startTime,
  endTime,
  done,
});
const at = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(2027, 1, 12, hours, minutes);
};
const ids = (plans: Activity[], time: string) => {
  const { now, until, next } = nowNext(plans, at(time));
  return { now: now?.id, until, next: next?.id };
};

describe("nowNext", () => {
  const surf = plan("surf", "13:00", "15:00");
  const dinner = plan("dinner", "19:00", "21:00");

  it("shows a plan from its start until its exact end", () => {
    expect(ids([surf, dinner], "13:00")).toEqual({ now: "surf", until: "15:00", next: "dinner" });
    expect(ids([surf, dinner], "14:59").now).toBe("surf");
    expect(ids([surf, dinner], "15:00")).toEqual({ next: "dinner" });
  });

  it("only has a next before the first plan, and nothing after the last", () => {
    expect(ids([surf, dinner], "08:00")).toEqual({ next: "surf" });
    expect(ids([surf, dinner], "22:00")).toEqual({});
  });

  it("lets a plan without an end last until the next one starts, two hours at most", () => {
    const lunch = plan("lunch", "12:00");
    expect(ids([lunch, surf], "12:59")).toEqual({ now: "lunch", next: "surf" });
    expect(ids([lunch, surf], "13:00").now).toBe("surf");
    expect(ids([lunch, dinner], "13:59").now).toBe("lunch");
    expect(ids([lunch, dinner], "14:00").now).toBeUndefined();
  });

  it("treats an end before the start as no end", () => {
    expect(ids([plan("odd", "12:00", "09:00")], "13:00")).toEqual({ now: "odd" });
  });

  it("skips what is ticked off, and plans without a time", () => {
    const plans = [plan("done", "13:00", "15:00", true), plan("sometime"), plan("done later", "16:00", "17:00", true), dinner];
    expect(ids(plans, "14:00")).toEqual({ next: "dinner" });
  });

  it("goes with the later start when two are running", () => {
    expect(ids([surf, plan("photos", "14:00", "14:30")], "14:10").now).toBe("photos");
  });
});
