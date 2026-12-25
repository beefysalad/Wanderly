import { describe, expect, it } from "vitest";
import type { AdminUserSummary } from "@/src/shared/types";
import { filterUsers, loggedInToday, userLine } from "./userListHelpers";

describe("loggedInToday", () => {
  const now = new Date("2026-01-02T12:00:00.000Z");

  it("covers the last 24 hours, and nobody who never logged in", () => {
    expect(loggedInToday("2026-01-01T13:00:00.000Z", now)).toBe(true);
    expect(loggedInToday("2026-01-01T11:00:00.000Z", now)).toBe(false);
    expect(loggedInToday(null, now)).toBe(false);
  });
});

const user = (overrides: Partial<AdminUserSummary> = {}): AdminUserSummary => ({
  id: "1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  imageUrl: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  lastLoginAt: null,
  stats: { trips: 0, groups: 0 },
  ...overrides,
});

describe("filterUsers", () => {
  const users = [user({ name: "Ada Lovelace", email: "ada@example.com" }), user({ id: "2", name: "Grace Hopper", email: "grace@example.com" })];

  it("matches by name, case-insensitively", () => {
    expect(filterUsers(users, "ada").map((u) => u.id)).toEqual(["1"]);
    expect(filterUsers(users, "GRACE").map((u) => u.id)).toEqual(["2"]);
  });

  it("matches by email", () => {
    expect(filterUsers(users, "grace@example").map((u) => u.id)).toEqual(["2"]);
  });

  it("returns everyone for a blank query", () => {
    expect(filterUsers(users, "")).toHaveLength(2);
  });
});

describe("userLine", () => {
  const now = new Date("2026-05-10T12:00:00Z");
  const user = (lastLoginAt: string | null) =>
    ({ stats: { trips: 1, groups: 2 }, createdAt: "2026-03-02T12:00:00Z", lastLoginAt }) as unknown as AdminUserSummary;

  it("sums up what someone has and when they last logged in", () => {
    expect(userLine(user("2026-04-20T12:00:00Z"), now)).toBe("1 trip, 2 groups, joined Mar 2, 2026, last login Apr 20");
    expect(userLine(user("2026-05-10T11:58:00Z"), now)).toMatch(/logged in today$/);
    expect(userLine(user(null), now)).toMatch(/never logged in$/);
  });
});
