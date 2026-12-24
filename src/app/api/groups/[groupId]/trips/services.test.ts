import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";

const mockFindGroupMembership = vi.fn();
const mockFindGroupOwnership = vi.fn();
vi.mock("../../repository", () => ({
  findGroupMembership: (...a: unknown[]) => mockFindGroupMembership(...a),
  findGroupOwnership: (...a: unknown[]) => mockFindGroupOwnership(...a),
}));

const mockDeleteUnused = vi.fn();
vi.mock("@/src/app/api/upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

const mockLockedTrip = vi.fn();
vi.mock("@/src/app/api/trips/lockTrip", () => ({
  withTripLock: async (_tripId: string, _userId: string, work: (tx: unknown, trip: unknown) => unknown) =>
    work("tx", mockLockedTrip()),
}));

const mockCountActivities = vi.fn();
const mockListTripImages = vi.fn();
const mockFindTripById = vi.fn();
const mockCreateTripRow = vi.fn();
const mockUpdateTripRow = vi.fn();
const mockDeleteTripRow = vi.fn();
vi.mock("./repository", () => ({
  countTripActivities: (...a: unknown[]) => mockCountActivities(...a),
  listTripImages: (...a: unknown[]) => mockListTripImages(...a),
  findTripById: (...a: unknown[]) => mockFindTripById(...a),
  createTripRow: (...a: unknown[]) => mockCreateTripRow(...a),
  updateTripRow: (...a: unknown[]) => mockUpdateTripRow(...a),
  deleteTripRow: (...a: unknown[]) => mockDeleteTripRow(...a),
}));

const mockSyncUserToDatabaseService = vi.fn();
vi.mock("../../../sync/syncService", () => ({
  syncUserToDatabaseService: (...a: unknown[]) => mockSyncUserToDatabaseService(...a),
}));

const mockNotifyMembers = vi.fn();
vi.mock("../../../notifications/notifyMembers", () => ({
  notifyGroupMembers: (...a: unknown[]) => mockNotifyMembers(...a),
}));

const mockPublish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => mockPublish(...a) }));

const { createTripService, deleteTripService, updateTripService } = await import("./services");

const token = { uid: "firebase-1" } as DecodedIdToken;
const user = { id: "user-1", name: "Alice", email: "alice@example.com" };
const membership = { groupId: "group-1", userId: "user-1" };
const ownership = { createdById: "user-1", name: "Trip Squad" };

beforeEach(() => {
  vi.clearAllMocks();
  mockSyncUserToDatabaseService.mockResolvedValue(user);
  mockNotifyMembers.mockResolvedValue(undefined);
  mockFindTripById.mockResolvedValue({ id: "trip-1", groupId: "group-1" });
});

describe("createTripService", () => {
  it("throws ForbiddenError when the user isn't a group member", async () => {
    mockFindGroupMembership.mockResolvedValue(null);

    await expect(
      createTripService(token, "group-1", {
        tripName: "Summer Trip",
        startDate: new Date("2026-06-01"),
        endDate: new Date("2026-06-10"),
        status: "planning",
      }),
    ).rejects.toThrow(ForbiddenError);
    expect(mockCreateTripRow).not.toHaveBeenCalled();
  });

  it("creates the trip and notifies members other than the creator", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockCreateTripRow.mockResolvedValue({ id: "trip-1", name: "Summer Trip" });

    const startDate = new Date("2026-06-01");
    const endDate = new Date("2026-06-10");
    await createTripService(token, "group-1", {
      tripName: "Summer Trip",
      startDate,
      endDate,
      location: "Osaka",
      status: "planning",
    });

    expect(mockCreateTripRow).toHaveBeenCalledWith({
      groupId: "group-1",
      createdById: "user-1",
      name: "Summer Trip",
      startDate,
      endDate,
      location: "Osaka",
      status: "planning",
    });
    expect(mockNotifyMembers).toHaveBeenCalledTimes(1);
    expect(mockNotifyMembers).toHaveBeenCalledWith(
      "group-1",
      "user-1",
      expect.objectContaining({ relatedTripId: "trip-1" }),
    );
    expect(mockPublish).toHaveBeenCalledWith({
      type: "trip:created",
      groupId: "group-1",
      tripId: "trip-1",
      actorId: "user-1",
    });
  });
});

describe("a trip without dates", () => {
  const input = { tripName: "Someday", status: "planning" as const };

  beforeEach(() => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockCreateTripRow.mockResolvedValue({ id: "trip-1", name: "Someday" });
  });

  it("can be created", async () => {
    await createTripService(token, "group-1", input);

    expect(mockCreateTripRow).toHaveBeenCalledWith(expect.objectContaining({ startDate: null, endDate: null }));
  });

  it("can't be created locked in", async () => {
    await expect(createTripService(token, "group-1", { ...input, status: "finalized" })).rejects.toThrow(
      new ValidationError("Set the trip's dates before locking it in"),
    );
    expect(mockCreateTripRow).not.toHaveBeenCalled();
  });
});

describe("updateTripService", () => {
  const dated = {
    id: "trip-1",
    groupId: "group-1",
    name: "Summer Trip",
    startDate: new Date("2026-06-01"),
    endDate: new Date("2026-06-10"),
    status: "planning",
    groupOwnerId: "user-1",
  };
  const update = (updates: Parameters<typeof updateTripService>[3]) =>
    updateTripService(token, "group-1", "trip-1", updates);

  beforeEach(() => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockLockedTrip.mockReturnValue(dated);
    mockCountActivities.mockResolvedValue(0);
    mockUpdateTripRow.mockResolvedValue({ id: "trip-1" });
  });

  it("throws NotFoundError when the trip doesn't belong to this group", async () => {
    // Found before the lock, whose membership check would answer differently for a trip that exists.
    mockFindTripById.mockResolvedValue({ id: "trip-1", groupId: "other-group" });

    await expect(update({ status: "cancelled" })).rejects.toThrow(NotFoundError);
    expect(mockLockedTrip).not.toHaveBeenCalled();
  });

  it("saves only what was sent, within the lock", async () => {
    await update({ status: "cancelled" });

    expect(mockUpdateTripRow).toHaveBeenCalledWith("trip-1", { status: "cancelled" }, "tx");
  });

  describe("date range", () => {
    it("rejects a new start date after the stored end date", async () => {
      await expect(update({ startDate: new Date("2026-06-11") })).rejects.toThrow(ValidationError);
      expect(mockUpdateTripRow).not.toHaveBeenCalled();
    });

    it("rejects a new end date before the stored start date", async () => {
      await expect(update({ endDate: new Date("2026-05-31") })).rejects.toThrow(ValidationError);
      expect(mockUpdateTripRow).not.toHaveBeenCalled();
    });

    it("accepts moving only the start date up to the stored end date", async () => {
      const startDate = new Date("2026-06-10");
      await update({ startDate });

      expect(mockUpdateTripRow).toHaveBeenCalledWith("trip-1", { startDate }, "tx");
    });

    it("accepts moving both dates past the stored range together", async () => {
      const startDate = new Date("2026-08-01");
      const endDate = new Date("2026-08-05");
      await update({ startDate, endDate });

      expect(mockUpdateTripRow).toHaveBeenCalledWith("trip-1", { startDate, endDate }, "tx");
    });

    it("rejects a lone date on a trip that has none", async () => {
      mockLockedTrip.mockReturnValue({ ...dated, startDate: null, endDate: null });

      await expect(update({ startDate: new Date("2026-06-01") })).rejects.toThrow(ValidationError);
    });
  });

  describe("clearing the dates", () => {
    const cleared = { startDate: null, endDate: null };

    it("is fine while nothing depends on them", async () => {
      await update(cleared);

      expect(mockUpdateTripRow).toHaveBeenCalledWith("trip-1", cleared, "tx");
    });

    it("is refused while the trip has plans, counted within the lock", async () => {
      mockCountActivities.mockResolvedValue(2);

      await expect(update(cleared)).rejects.toThrow(
        new ValidationError("Move or delete this trip's plans before clearing its dates"),
      );
      expect(mockCountActivities).toHaveBeenCalledWith("trip-1", "tx");
      expect(mockUpdateTripRow).not.toHaveBeenCalled();
    });

    it("is refused on a trip that is locked in", async () => {
      mockLockedTrip.mockReturnValue({ ...dated, status: "finalized" });

      await expect(update(cleared)).rejects.toThrow(
        new ValidationError("Open the trip up again before clearing its dates"),
      );
    });

    it("can't be combined with locking in", async () => {
      await expect(update({ ...cleared, status: "finalized" })).rejects.toThrow(
        new ValidationError("Set the trip's dates before locking it in"),
      );
    });
  });

  it("can't lock in a trip without dates", async () => {
    mockLockedTrip.mockReturnValue({ ...dated, startDate: null, endDate: null });

    await expect(update({ status: "finalized" })).rejects.toThrow(
      new ValidationError("Set the trip's dates before locking it in"),
    );
  });
});

describe("locking a trip in", () => {
  const planned = {
    id: "trip-1",
    groupId: "group-1",
    name: "Siargao",
    startDate: new Date("2027-02-11"),
    endDate: new Date("2027-02-15"),
    status: "planning",
    groupOwnerId: "user-1",
  };
  const lock = () => updateTripService(token, "group-1", "trip-1", { status: "finalized" });

  beforeEach(() => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockLockedTrip.mockReturnValue(planned);
    mockUpdateTripRow.mockResolvedValue({ id: "trip-1", name: "Siargao" });
  });

  it("tells the group who did it, once", async () => {
    await lock();

    expect(mockNotifyMembers.mock.calls).toEqual([
      [
        "group-1",
        "user-1",
        {
          type: "trip_updated",
          title: "Trip locked in",
          message: "Alice locked in 'Siargao'",
          relatedTripId: "trip-1",
        },
      ],
    ]);
    expect(mockPublish.mock.calls).toEqual([
      [{ type: "trip:locked", groupId: "group-1", tripId: "trip-1", actorId: "user-1" }],
    ]);
  });

  it("never puts a whole email in the notice", async () => {
    mockSyncUserToDatabaseService.mockResolvedValue({ ...user, name: "" });
    await lock();

    expect(mockNotifyMembers.mock.calls[0][2].message).toBe("alice locked in 'Siargao'");
  });

  it("sends nothing when someone else had already done it by the time the row was locked", async () => {
    mockLockedTrip.mockReturnValue({ ...planned, status: "finalized" });
    await lock();

    expect(mockNotifyMembers).not.toHaveBeenCalled();
    expect(mockPublish).toHaveBeenCalledWith(expect.objectContaining({ type: "trip:updated" }));
  });

  it("sends no notice for other changes, or for opening it up again", async () => {
    mockLockedTrip.mockReturnValue({ ...planned, status: "finalized" });
    await updateTripService(token, "group-1", "trip-1", { status: "planning" });
    await updateTripService(token, "group-1", "trip-1", { name: "Cebu" });

    expect(mockNotifyMembers).not.toHaveBeenCalled();
  });
});

describe("deleteTripService", () => {
  it("throws ForbiddenError when the user isn't the trip creator", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockFindTripById.mockResolvedValue({
      id: "trip-1",
      groupId: "group-1",
      name: "Summer Trip",
      createdById: "someone-else",
    });

    await expect(deleteTripService(token, "group-1", "trip-1")).rejects.toThrow(ForbiddenError);
    expect(mockDeleteTripRow).not.toHaveBeenCalled();
  });

  it("deletes first, then announces it, when the creator deletes", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockFindTripById.mockResolvedValue({
      id: "trip-1",
      groupId: "group-1",
      name: "Summer Trip",
      createdById: "user-1",
    });

    const callOrder: string[] = [];
    mockListTripImages.mockImplementation(async () => {
      callOrder.push("read images");
      return ["https://img.test/qr"];
    });
    mockNotifyMembers.mockImplementation(async () => void callOrder.push("notify"));
    mockPublish.mockImplementation(() => void callOrder.push("publish"));
    mockDeleteTripRow.mockImplementation(async () => {
      callOrder.push("delete");
    });

    await deleteTripService(token, "group-1", "trip-1");

    expect(mockDeleteTripRow).toHaveBeenCalledWith("trip-1", "tx");
    // The expenses go with the trip, so their QR codes have to be read before it.
    expect(callOrder).toEqual(["read images", "delete", "publish", "notify"]);
    expect(mockListTripImages).toHaveBeenCalledWith("trip-1", "tx");
    expect(mockDeleteUnused).toHaveBeenCalledWith(["https://img.test/qr"]);
    expect(mockNotifyMembers.mock.calls[0][2]).not.toHaveProperty("relatedTripId");
  });

  it("announces nothing when the delete fails", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockFindTripById.mockResolvedValue({ id: "trip-1", groupId: "group-1", name: "Summer Trip", createdById: "user-1" });
    mockDeleteTripRow.mockRejectedValueOnce(new Error("db down"));

    await expect(deleteTripService(token, "group-1", "trip-1")).rejects.toThrow("db down");
    expect(mockDeleteUnused).not.toHaveBeenCalled();
    expect(mockPublish).not.toHaveBeenCalled();
    expect(mockNotifyMembers).not.toHaveBeenCalled();
  });

  it("lets the group owner delete a trip whose creator's account was deleted", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue(ownership);
    mockFindTripById.mockResolvedValue({ id: "trip-1", groupId: "group-1", name: "Summer Trip", createdById: null });

    await deleteTripService(token, "group-1", "trip-1");

    expect(mockDeleteTripRow).toHaveBeenCalledWith("trip-1", "tx");
  });

  it("does not let other members delete a trip whose creator's account was deleted", async () => {
    mockFindGroupMembership.mockResolvedValue(membership);
    mockFindGroupOwnership.mockResolvedValue({ ...ownership, createdById: "owner-9" });
    mockFindTripById.mockResolvedValue({ id: "trip-1", groupId: "group-1", name: "Summer Trip", createdById: null });

    await expect(deleteTripService(token, "group-1", "trip-1")).rejects.toThrow(ForbiddenError);
    expect(mockDeleteTripRow).not.toHaveBeenCalled();
  });
});
