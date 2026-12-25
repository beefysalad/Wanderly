import { describe, expect, it } from "vitest";
import type { Activity, Group, Trip } from "@/src/shared/types";
import { answeredCount, daysPlanned, lockChecklist, STAGE_LABEL, tripStage } from "./tripStage";

const today = new Date(2027, 1, 12, 9);
const day = (date: number) => new Date(2027, 1, date).toISOString();
const base: Trip = { id: "t1", groupId: "g1", name: "Siargao", activities: [], createdAt: "" };
const soon = { ...base, startDate: day(20), endDate: day(22) };
const running = { ...base, startDate: day(11), endDate: day(15) };
const lastDayToday = { ...base, startDate: day(10), endDate: day(12) };
const endedYesterday = { ...base, startDate: day(8), endDate: day(11) };
const undated = base;

describe("tripStage", () => {
  it("comes from the dates once there are any, and from what was decided before them", () => {
    expect(tripStage({ ...soon, status: "planning" }, today)).toBe("deciding");
    expect(tripStage(soon, today)).toBe("deciding");
    expect(tripStage({ ...soon, status: "finalized" }, today)).toBe("locked");
    expect(tripStage({ ...running, status: "planning" }, today)).toBe("live");
    expect(tripStage({ ...lastDayToday, status: "planning" }, today)).toBe("live");
    expect(tripStage({ ...endedYesterday, status: "finalized" }, today)).toBe("wrapped");
    expect(tripStage({ ...undated, status: "finalized" }, today)).toBe("deciding");
  });

  it("is cancelled whatever the dates say", () => {
    expect(tripStage({ ...running, status: "cancelled" }, today)).toBe("cancelled");
    expect(tripStage({ ...undated, status: "cancelled" }, today)).toBe("cancelled");
  });

  it("has a name people can read", () => {
    expect(STAGE_LABEL.live).toBe("Happening now");
  });
});

describe("lockChecklist", () => {
  const group = {
    memberEmails: ["ana@x.com", "ben@x.com"],
    memberIds: { "ana@x.com": "ana", "ben@x.com": "ben" },
  } as unknown as Group;
  const plan = (id: string, date: string) => ({ id, title: id, date }) as Activity;
  const going = (userId: string) => ({ userId, name: userId, answer: "going" as const });
  const rows = (trip: Trip) => Object.fromEntries(lockChecklist(trip, group).map(({ key, detail, ok }) => [key, [detail, ok]]));

  it("says what is still missing", () => {
    expect(rows(undated)).toEqual({
      dates: ["Not set", false],
      place: ["Not set", false],
      answers: ["0 of 2", false],
      plans: ["Needs dates", false],
    });
  });

  it("counts members' answers and days with a plan", () => {
    const trip = {
      ...soon,
      location: "General Luna",
      answers: [going("ana"), going("ben"), going("left-the-group")],
      activities: [plan("a", day(20)), plan("b", day(20)), plan("c", day(22)), plan("stray", day(28))],
    };
    expect(rows(trip)).toEqual({
      dates: ["Feb 20 to 22", true],
      place: ["General Luna", true],
      answers: ["2 of 2", true],
      plans: ["2 of 3", false],
    });
    expect(answeredCount(trip, group)).toEqual({ answered: 2, total: 2 });
    expect(daysPlanned(trip)).toEqual({ planned: 2, total: 3 });
  });
});
