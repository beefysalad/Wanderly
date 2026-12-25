import { describe, expect, it } from "vitest";
import {
  FORMER_MEMBER,
  transformActivity,
  transformGroup,
  transformGroupListItem,
  transformTrip,
  transformTripListItem,
} from "./transformers";

const alice = { id: "u-alice", name: "Alice", email: "alice@x.com" };
const bob = { id: "u-bob", name: null as string | null, email: "bob@x.com" };

const activityRow = {
  id: "a1",
  date: new Date("2026-10-01"),
  title: "Museum",
  startTime: "09:00",
  endTime: null,
  location: null,
  notes: null,
  done: false,
  transportationMode: null,
  pickupTime: null,
  pickupLocation: null,
  dropoffLocation: null,
};

const tripRow = {
  id: "t1",
  groupId: "g1",
  name: "Japan",
  startDate: new Date("2026-10-01"),
  endDate: new Date("2026-10-10"),
  location: "Tokyo",
  status: "planning" as const,
  createdAt: new Date("2026-09-01"),
  creator: alice,
  activities: [activityRow],
  answers: [],
};

const groupRow = {
  id: "g1",
  name: "Crew",
  code: "ABC123",
  colorScheme: "orange",
  emoji: "🌴",
  createdAt: new Date("2026-09-01"),
  creator: alice,
  members: [
    { user: { ...alice, imageUrl: null }, joinedAt: new Date("2026-09-01") },
    { user: { ...bob, imageUrl: "https://img" }, joinedAt: new Date("2026-09-02") },
  ],
  trips: [tripRow],
};

describe("a group's cover", () => {
  it.each([
    ["transformGroup", transformGroup],
    ["transformGroupListItem", transformGroupListItem],
  ])("is passed on by %s, and left out when there is none", (_, transform) => {
    const row = { ...groupRow, trips: [] };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(transform({ ...row, coverImage: "https://img.test/c" } as any).coverImage).toBe("https://img.test/c");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(transform({ ...row, coverImage: null } as any).coverImage).toBeUndefined();
  });
});

describe("transformGroup", () => {
  it("builds member name/id/metadata maps keyed by email", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformGroup(groupRow as any);

    expect(result.memberEmails).toEqual(["alice@x.com", "bob@x.com"]);
    expect(result.memberIds).toEqual({ "alice@x.com": "u-alice", "bob@x.com": "u-bob" });
    expect(result.memberNames).toEqual({ "alice@x.com": "Alice", "bob@x.com": "bob" });
  });

  it("falls back to the email's local part and carries imageUrl when a member has no name", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformGroup(groupRow as any);

    expect(result.memberMetadata?.["bob@x.com"]).toEqual({
      joinedAt: "2026-09-02T00:00:00.000Z",
      name: "bob",
      imageUrl: "https://img",
    });
  });

  it("maps the creator's identity and passes trips through transformTrip", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformGroup(groupRow as any);

    expect(result.createdBy).toBe("Alice");
    expect(result.createdByEmail).toBe("alice@x.com");
    expect(result.code).toBe("ABC123");
    expect(result.trips).toHaveLength(1);
    expect(result.trips?.[0].id).toBe("t1");
  });
});

describe("transformTrip", () => {
  it("maps fields and nested activities", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformTrip(tripRow as any);

    expect(result).toMatchObject({
      id: "t1",
      groupId: "g1",
      name: "Japan",
      location: "Tokyo",
      status: "planning",
      createdBy: "Alice",
      createdById: "u-alice",
    });
    expect(result.activities).toHaveLength(1);
    expect(result.activities?.[0].id).toBe("a1");
  });

  it("shows the former-member placeholder and no id when the creator's account was deleted", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformTrip({ ...tripRow, creator: null } as any);

    expect(result.createdBy).toBe(FORMER_MEMBER);
    expect(result.createdById).toBeUndefined();
  });
});

describe("a trip's answers", () => {
  it("carry a name and an id, never an email", () => {
    const answers = [
      { answer: "going", userId: "u-bob", tempName: null, user: { ...bob, imageUrl: "https://img" } },
      { answer: "no", userId: null, tempName: "Dee", user: null },
      { answer: "maybe", userId: null, tempName: null, user: null },
    ];
    const row = { ...tripRow, answers, activities: [], coverImage: "https://img.test/trip" };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(transformTrip(row as any).coverImage).toBe("https://img.test/trip");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformTrip(row as any).answers;

    expect(result).toEqual([
      { userId: "u-bob", name: "bob", imageUrl: "https://img", answer: "going" },
      { userId: undefined, name: "Dee", imageUrl: undefined, answer: "no" },
      { userId: undefined, name: FORMER_MEMBER, imageUrl: undefined, answer: "maybe" },
    ]);
    expect(JSON.stringify(result)).not.toContain("@");
  });
});

describe("a trip's stored dates and status", () => {
  it.each([
    ["transformTrip", transformTrip],
    ["transformTripListItem", transformTripListItem],
  ])("leaves dates out of %s when there are none, and reads ongoing as locked in", (_, transform) => {
    const row = { ...tripRow, startDate: null, endDate: null, status: "ongoing", _count: { activities: 0 } };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transform(row as any);

    expect(result.startDate).toBeUndefined();
    expect(result.endDate).toBeUndefined();
    expect(result.status).toBe("finalized");
  });
});

const listTripRow = {
  id: "t1",
  groupId: "g1",
  name: "Japan",
  startDate: new Date("2026-10-01"),
  endDate: new Date("2026-10-10"),
  location: "Tokyo",
  status: "planning" as const,
  createdAt: new Date("2026-09-01"),
  _count: { activities: 3 },
  answers: [],
};

const listGroupRow = {
  ...groupRow,
  trips: [listTripRow],
};

describe("transformGroupListItem", () => {
  it("builds the same member maps and identity fields as transformGroup", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformGroupListItem(listGroupRow as any);

    expect(result.memberEmails).toEqual(["alice@x.com", "bob@x.com"]);
    expect(result.memberIds).toEqual({ "alice@x.com": "u-alice", "bob@x.com": "u-bob" });
    expect(result.createdBy).toBe("Alice");
    expect(result.createdByEmail).toBe("alice@x.com");
  });

  it("maps trips via transformTripListItem, with an activity count instead of the full array", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformGroupListItem(listGroupRow as any);

    expect(result.trips).toHaveLength(1);
    expect(result.trips?.[0]).toMatchObject({ id: "t1", activityCount: 3 });
    expect(result.trips?.[0].activities).toBeUndefined();
  });
});

describe("transformTripListItem", () => {
  it("maps trip fields and turns the activities _count into activityCount", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformTripListItem(listTripRow as any);

    expect(result).toEqual({
      id: "t1",
      groupId: "g1",
      name: "Japan",
      startDate: "2026-10-01T00:00:00.000Z",
      endDate: "2026-10-10T00:00:00.000Z",
      location: "Tokyo",
      status: "planning",
      createdAt: "2026-09-01T00:00:00.000Z",
      activityCount: 3,
      answers: [],
    });
    expect(result.activities).toBeUndefined();
  });

  it("never touches an activities array (the list select doesn't fetch one)", () => {
    // A trip with zero activities should still just report a count of 0, not an empty array.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformTripListItem({ ...listTripRow, _count: { activities: 0 } } as any);

    expect(result.activityCount).toBe(0);
    expect(result.activities).toBeUndefined();
  });
});

describe("transformActivity", () => {
  it("maps required fields and turns nulls into undefined", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = transformActivity(activityRow as any);

    expect(result).toEqual({
      id: "a1",
      date: "2026-10-01T00:00:00.000Z",
      title: "Museum",
      startTime: "09:00",
      endTime: undefined,
      location: undefined,
      notes: undefined,
      done: false,
      transportationMode: undefined,
      pickupTime: undefined,
      pickupLocation: undefined,
      dropoffLocation: undefined,
    });
  });
});
