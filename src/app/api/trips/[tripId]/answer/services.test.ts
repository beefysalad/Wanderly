import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, ValidationError } from "@/src/lib/errors";

const mockSync = vi.fn();
vi.mock("../../../sync/syncService", () => ({ syncUserToDatabaseService: (...a: unknown[]) => mockSync(...a) }));

const mockLock = vi.fn();
vi.mock("../../lockTrip", () => ({
  withTripLock: async (tripId: string, userId: string, work: (tx: unknown, trip: unknown) => unknown) =>
    work("tx", await mockLock(tripId, userId)),
}));

const mockFindAnswer = vi.fn();
const mockSaveAnswer = vi.fn();
vi.mock("./repository", () => ({
  findAnswer: (...a: unknown[]) => mockFindAnswer(...a),
  saveAnswer: (...a: unknown[]) => mockSaveAnswer(...a),
}));

const mockNotify = vi.fn();
vi.mock("../../../notifications/notifyMembers", () => ({ notifyGroupMembers: (...a: unknown[]) => mockNotify(...a) }));
const mockPublish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => mockPublish(...a) }));

const { saveAnswerService } = await import("./services");

const token = { uid: "f1" } as DecodedIdToken;
const trip = { id: "t1", groupId: "g1", name: "Siargao", startDate: null, endDate: null, status: "planning" };
const save = (answer: "going" | "maybe" | "no") => saveAnswerService(token, "t1", { answer });

beforeEach(() => {
  vi.clearAllMocks();
  mockSync.mockResolvedValue({ id: "u1", name: "", email: "ana@x.com" });
  mockLock.mockResolvedValue(trip);
  mockFindAnswer.mockResolvedValue(null);
});

describe("saveAnswerService", () => {
  it("saves the answer within the lock and refreshes the group, without a notice while deciding", async () => {
    await save("going");

    expect(mockLock).toHaveBeenCalledWith("t1", "u1");
    expect(mockSaveAnswer).toHaveBeenCalledWith("tx", "t1", "u1", "going");
    expect(mockPublish).toHaveBeenCalledWith({ type: "answer:changed", groupId: "g1", tripId: "t1", actorId: "u1" });
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("passes on the refusal for someone who isn't a member", async () => {
    mockLock.mockRejectedValue(new ForbiddenError());

    await expect(save("going")).rejects.toThrow(ForbiddenError);
    expect(mockPublish).not.toHaveBeenCalled();
  });

  it.each([
    ["This trip is cancelled", { status: "cancelled" }],
    ["This trip is over", { startDate: new Date("2020-01-01"), endDate: new Date("2020-01-02") }],
  ])("refuses with '%s'", async (message, changes) => {
    mockLock.mockResolvedValue({ ...trip, ...changes });

    await expect(save("going")).rejects.toThrow(new ValidationError(message));
    expect(mockSaveAnswer).not.toHaveBeenCalled();
  });

  describe("once the trip is locked in", () => {
    beforeEach(() => mockLock.mockResolvedValue({ ...trip, status: "finalized" }));

    it.each([
      ["going", "no", "ana can't make it to 'Siargao'"],
      ["going", "maybe", "ana might not make it to 'Siargao'"],
      ["no", "going", "ana is coming to 'Siargao'"],
      [null, "going", "ana is coming to 'Siargao'"],
    ] as const)("tells the group once when %s becomes %s", async (before, after, message) => {
      mockFindAnswer.mockResolvedValue(before);
      await save(after);

      expect(mockNotify).toHaveBeenCalledTimes(1);
      expect(mockNotify).toHaveBeenCalledWith(
        "g1",
        "u1",
        expect.objectContaining({ type: "trip_updated", message, relatedTripId: "t1" }),
      );
    });

    it("sends no notice when nobody joins or drops out", async () => {
      mockFindAnswer.mockResolvedValue("maybe");
      await save("no");
      expect(mockNotify).not.toHaveBeenCalled();
    });

    it("does nothing at all for an unchanged answer", async () => {
      mockFindAnswer.mockResolvedValue("going");
      await save("going");

      expect(mockSaveAnswer).not.toHaveBeenCalled();
      expect(mockPublish).not.toHaveBeenCalled();
      expect(mockNotify).not.toHaveBeenCalled();
    });
  });
});
