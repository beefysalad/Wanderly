import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";

const calls: string[] = [];
const mockFindTrip = vi.fn();
const mockMember = vi.fn();
const mockLockedTrip = vi.fn();
const mockRead = vi.fn();

const tx = {
  $queryRaw: (strings: TemplateStringsArray) => {
    const sql = strings.join("?");
    const member = sql.includes('"GroupMember"');
    calls.push(member ? "lock membership" : "lock trip");
    return member ? mockMember(sql) : mockLockedTrip(sql);
  },
  trip: {
    findUniqueOrThrow: () => {
      calls.push("read trip");
      return mockRead();
    },
  },
};
const mockTransaction = vi.fn(async (work: (client: typeof tx) => unknown) => work(tx));
vi.mock("@/src/lib/prisma", () => ({
  default: {
    trip: { findUnique: () => mockFindTrip() },
    $transaction: (work: never) => mockTransaction(work),
  },
}));

const { lockTrips, withDeadlockRetry, withTripLock } = await import("./lockTrip");

const row = { id: "t1", groupId: "g1", name: "Japan", startDate: null, endDate: null, status: "planning" };

beforeEach(() => {
  vi.clearAllMocks();
  calls.length = 0;
  mockFindTrip.mockResolvedValue({ groupId: "g1" });
  mockMember.mockResolvedValue([{ userId: "u1" }]);
  mockLockedTrip.mockResolvedValue([{ id: "t1" }]);
  mockRead.mockResolvedValue({ ...row, group: { createdById: "owner" } });
});

describe("withTripLock", () => {
  it("locks the membership, then the trip, and reads the trip only after both", async () => {
    const result = await withTripLock("t1", "u1", async (_tx, trip) => {
      calls.push("work");
      return trip;
    });

    expect(calls).toEqual(["lock membership", "lock trip", "read trip", "work"]);
    expect(mockMember.mock.calls[0][0]).toContain("FOR SHARE");
    expect(mockLockedTrip.mock.calls[0][0]).toContain("FOR UPDATE");
    expect(result).toEqual({ ...row, groupOwnerId: "owner" });
  });

  it("is a 404 for a missing trip, or one deleted while waiting", async () => {
    mockFindTrip.mockResolvedValueOnce(null);
    await expect(withTripLock("t1", "u1", vi.fn())).rejects.toThrow(NotFoundError);

    mockLockedTrip.mockResolvedValueOnce([]);
    await expect(withTripLock("t1", "u1", vi.fn())).rejects.toThrow(NotFoundError);
  });

  it("refuses someone who isn't a member by the time of the write", async () => {
    const work = vi.fn();
    mockMember.mockResolvedValue([]);

    await expect(withTripLock("t1", "u1", work)).rejects.toThrow(ForbiddenError);
    expect(work).not.toHaveBeenCalled();
  });
});

describe("lockTrips", () => {
  it("locks in id order and does nothing for an empty list", async () => {
    await lockTrips(tx as never, []);
    expect(calls).toEqual([]);

    await lockTrips(tx as never, ["b", "a"]);
    expect(mockLockedTrip.mock.calls[0][0]).toMatch(/ORDER BY "id"\s+FOR UPDATE/);
  });
});

describe("withDeadlockRetry", () => {
  const deadlock = Object.assign(new Error("deadlock"), { code: "P2034" });

  it("runs the work again after a deadlock", async () => {
    const work = vi.fn().mockRejectedValueOnce(deadlock).mockResolvedValue("saved");

    await expect(withDeadlockRetry(work)).resolves.toBe("saved");
    expect(work).toHaveBeenCalledTimes(2);
  });

  it("gives up after three tries, and doesn't repeat any other failure", async () => {
    const stuck = vi.fn().mockRejectedValue(deadlock);
    await expect(withDeadlockRetry(stuck)).rejects.toBe(deadlock);
    expect(stuck).toHaveBeenCalledTimes(3);

    const broken = vi.fn().mockRejectedValue(new Error("no"));
    await expect(withDeadlockRetry(broken)).rejects.toThrow("no");
    expect(broken).toHaveBeenCalledTimes(1);
  });
});
