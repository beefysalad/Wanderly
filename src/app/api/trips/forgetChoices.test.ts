import { beforeEach, expect, it, vi } from "vitest";

const calls: unknown[] = [];
vi.mock("./lockTrip", () => ({ lockTrips: async (_tx: unknown, ids: string[]) => void calls.push(["lock", ids]) }));

const { forgetUpcomingChoices } = await import("./forgetChoices");

const now = new Date("2027-02-01T00:00:00.000Z");
const findMany = vi.fn();
const tx = {
  trip: { findMany: (args: unknown) => (calls.push("read dates"), findMany(args)) },
  tripAnswer: { deleteMany: async (args: unknown) => void calls.push(["answers", args]) },
  tripIdeaVote: { deleteMany: async (args: unknown) => void calls.push(["votes", args]) },
};

beforeEach(() => {
  calls.length = 0;
  findMany.mockResolvedValue([
    { id: "undated", startDate: null },
    { id: "ahead", startDate: new Date("2027-02-12") },
    { id: "started", startDate: new Date("2027-01-30") },
  ]);
});

it("drops answers and votes only on trips that haven't started, judged after locking them", async () => {
  await forgetUpcomingChoices(tx as never, "u1", ["undated", "ahead", "started"], now);

  const upcoming = { in: ["undated", "ahead"] };
  expect(calls).toEqual([
    ["lock", ["undated", "ahead", "started"]],
    "read dates",
    ["answers", { where: { userId: "u1", tripId: upcoming } }],
    ["votes", { where: { userId: "u1", idea: { tripId: upcoming } } }],
  ]);
});
