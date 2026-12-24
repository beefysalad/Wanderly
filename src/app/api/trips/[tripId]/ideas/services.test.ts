import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";

const access = {
  isPublicDemoTrip: vi.fn(),
  resolveUserId: vi.fn(),
  verifyGuestTripAccess: vi.fn(),
  verifyTripAccess: vi.fn(),
};
vi.mock("../../access", () => access);

vi.mock("../../../sync/syncService", () => ({
  syncUserToDatabaseService: async () => ({ id: "u1", name: "Ana", email: "ana@x.com" }),
}));

const lockedTrip = vi.fn();
vi.mock("../../lockTrip", () => ({
  withTripLock: async (tripId: string, userId: string, work: (tx: unknown, trip: unknown) => unknown) =>
    work("tx", await lockedTrip(tripId, userId)),
}));

const rows = {
  createIdea: vi.fn(),
  deleteIdea: vi.fn(),
  findIdea: vi.fn(),
  linkIdea: vi.fn(),
  listIdeas: vi.fn(),
  removeVote: vi.fn(),
  saveVote: vi.fn(),
};
vi.mock("./repository", () => rows);

const createActivityRow = vi.fn();
vi.mock("../activities/repository", () => ({ createActivityRow: (...a: unknown[]) => createActivityRow(...a) }));
const announceNewActivity = vi.fn();
vi.mock("../activities/services", async () => {
  const { ValidationError } = await import("@/src/lib/errors");
  return {
    announceNewActivity: (...a: unknown[]) => announceNewActivity(...a),
    assertWithinTrip: (date: Date, trip: { startDate: Date | null; endDate: Date | null }) => {
      if (!trip.startDate || !trip.endDate || date < trip.startDate || date > trip.endDate) {
        throw new ValidationError("outside the trip");
      }
    },
  };
});

const publish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => publish(...a) }));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { addIdeaService, deleteIdeaService, listIdeasForGuestService, listIdeasService, planIdeaService, voteService } =
  await import("./services");

const token = { uid: "f1" } as DecodedIdToken;
const trip = {
  id: "t1",
  groupId: "g1",
  name: "Siargao",
  startDate: new Date("2099-02-11"),
  endDate: new Date("2099-02-15"),
  status: "planning",
  groupOwnerId: "owner",
};
const idea = { id: "i1", tripId: "t1", title: "Surf lesson", createdById: "u1", activityId: null };
const day = new Date("2099-02-12");
const changed = { type: "idea:changed", groupId: "g1", tripId: "t1", itemId: "i1", actorId: "u1" };

beforeEach(() => {
  vi.clearAllMocks();
  lockedTrip.mockResolvedValue(trip);
  rows.findIdea.mockResolvedValue(idea);
  rows.createIdea.mockResolvedValue({ id: "i1" });
  rows.listIdeas.mockResolvedValue([]);
  createActivityRow.mockResolvedValue({ id: "a1", title: "Surf lesson" });
  access.isPublicDemoTrip.mockResolvedValue(false);
  access.verifyTripAccess.mockResolvedValue({ user: { id: "u1" } });
});

describe("reading ideas", () => {
  it("is for members, who see their own votes", async () => {
    await expect(listIdeasService(token, "t1")).resolves.toEqual({ ideas: [], viewerId: "u1" });

    access.verifyTripAccess.mockRejectedValue(new ForbiddenError());
    await expect(listIdeasService(token, "t1")).rejects.toThrow(ForbiddenError);
  });

  it("is open to anyone for the demo trip", async () => {
    access.isPublicDemoTrip.mockResolvedValue(true);
    await expect(listIdeasService(token, "t1")).resolves.toEqual({ ideas: [], viewerId: null });
    expect(access.verifyTripAccess).not.toHaveBeenCalled();
  });

  it("refuses a guest of another group", async () => {
    access.verifyGuestTripAccess.mockRejectedValue(new ForbiddenError("Invalid guest access"));
    await expect(listIdeasForGuestService("g2", "t1")).rejects.toThrow(ForbiddenError);
    expect(rows.listIdeas).not.toHaveBeenCalled();
  });
});

describe("adding an idea", () => {
  it("starts it with the adder's vote", async () => {
    await addIdeaService(token, "t1", { title: "Surf lesson" });

    expect(rows.createIdea).toHaveBeenCalledWith("tx", { tripId: "t1", title: "Surf lesson", createdById: "u1" });
    expect(publish).toHaveBeenCalledExactlyOnceWith(changed);
  });
});

describe("voting", () => {
  it("saves and takes back a vote", async () => {
    await voteService(token, "t1", "i1", { voted: true });
    expect(rows.saveVote).toHaveBeenCalledWith("tx", "i1", "u1");

    await voteService(token, "t1", "i1", { voted: false });
    expect(rows.removeVote).toHaveBeenCalledWith("tx", "i1", "u1");
    // Without who did it: guests and members only see how many voted.
    const anonymous = { type: "idea:changed", groupId: "g1", tripId: "t1", itemId: "i1" };
    expect(publish.mock.calls).toEqual([[anonymous], [anonymous]]);
  });
});

describe("putting an idea on a day", () => {
  it("makes one normal activity, links it, and announces it once", async () => {
    await planIdeaService(token, "t1", "i1", { date: day });

    expect(createActivityRow).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ tripId: "t1", title: "Surf lesson", date: day, startTime: null }),
      "tx",
    );
    expect(rows.linkIdea).toHaveBeenCalledWith("tx", "i1", "a1");
    expect(announceNewActivity).toHaveBeenCalledExactlyOnceWith(
      { id: "t1", groupId: "g1", name: "Siargao" },
      expect.objectContaining({ id: "u1" }),
      { id: "a1", title: "Surf lesson" },
    );
  });

  it("refuses an idea someone else has just planned, and adds nothing", async () => {
    rows.findIdea.mockResolvedValue({ ...idea, activityId: "a0" });

    await expect(planIdeaService(token, "t1", "i1", { date: day })).rejects.toThrow(ConflictError);
    expect(createActivityRow).not.toHaveBeenCalled();
    expect(announceNewActivity).not.toHaveBeenCalled();
  });

  it.each([
    ["outside the dates", { date: new Date("2099-02-16") }, trip],
    ["on a trip without dates", { date: day }, { ...trip, startDate: null, endDate: null }],
  ])("is refused %s", async (_, body, current) => {
    lockedTrip.mockResolvedValue(current);
    await expect(planIdeaService(token, "t1", "i1", body)).rejects.toThrow(ValidationError);
    expect(createActivityRow).not.toHaveBeenCalled();
  });
});

describe("deleting an idea", () => {
  it.each([
    ["the person who added it", "u1", "owner"],
    ["the group owner", "someone", "u1"],
  ])("is for %s, also on a trip that is over", async (_, createdById, groupOwnerId) => {
    rows.findIdea.mockResolvedValue({ ...idea, createdById });
    lockedTrip.mockResolvedValue({ ...trip, groupOwnerId, startDate: new Date("2020-01-01"), endDate: new Date("2020-01-02") });

    await deleteIdeaService(token, "t1", "i1");
    expect(rows.deleteIdea).toHaveBeenCalledWith("tx", "i1");
    expect(publish).toHaveBeenCalledWith(changed);
  });

  it("is refused for anyone else", async () => {
    rows.findIdea.mockResolvedValue({ ...idea, createdById: "someone" });
    await expect(deleteIdeaService(token, "t1", "i1")).rejects.toThrow(ForbiddenError);
    expect(rows.deleteIdea).not.toHaveBeenCalled();
  });
});

describe.each([
  ["voting", () => voteService(token, "t1", "i1", { voted: true })],
  ["planning", () => planIdeaService(token, "t1", "i1", { date: day })],
  ["deleting", () => deleteIdeaService(token, "t1", "i1")],
])("%s", (_, act) => {
  it.each([
    ["missing", null],
    ["from another trip", { ...idea, tripId: "t2" }],
  ])("says so when the idea is %s", async (_why, found) => {
    rows.findIdea.mockResolvedValue(found);
    await expect(act()).rejects.toThrow(new NotFoundError("Idea not found"));
  });
});

describe.each([
  ["adding", () => addIdeaService(token, "t1", { title: "Surf" })],
  ["voting", () => voteService(token, "t1", "i1", { voted: true })],
  ["planning", () => planIdeaService(token, "t1", "i1", { date: day })],
])("%s", (_, act) => {
  it.each([
    ["This trip is cancelled", { ...trip, status: "cancelled" }],
    ["This trip is over", { ...trip, startDate: new Date("2020-01-01"), endDate: new Date("2020-01-02") }],
  ])("is refused with '%s'", async (message, current) => {
    lockedTrip.mockResolvedValue(current);
    await expect(act()).rejects.toThrow(new ValidationError(message));
    expect(publish).not.toHaveBeenCalled();
  });
});
