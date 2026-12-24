import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";

const mockFindTrip = vi.fn();
const mockFindCover = vi.fn();
vi.mock("./repository", () => ({
  findTripWithMembership: (...a: unknown[]) => mockFindTrip(...a),
  findTripCover: (...a: unknown[]) => mockFindCover(...a),
}));
const mockUpdateTrip = vi.fn();
vi.mock("../../../groups/[groupId]/trips/repository", () => ({ updateTripRow: (...a: unknown[]) => mockUpdateTrip(...a) }));
vi.mock("../../lockTrip", () => ({
  withTripLock: async (_tripId: string, _userId: string, work: (tx: unknown) => unknown) => work("tx"),
}));
vi.mock("../../../sync/syncService", () => ({ syncUserToDatabaseService: async () => ({ id: "u1" }) }));
const mockPublish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => mockPublish(...a) }));
const mockStore = vi.fn();
vi.mock("@/src/lib/store-image", () => ({ storeImage: (...a: unknown[]) => mockStore(...a) }));
const mockDeleteUnused = vi.fn();
vi.mock("@/src/app/api/upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { removeTripCoverService, setTripCoverService } = await import("./services");

const token = { uid: "f1" } as DecodedIdToken;
const file = new File([new Uint8Array(3)], "beach.jpg", { type: "image/jpeg" });
const trip = { groupId: "g1", group: { code: "ABC123", members: [{ role: "member" }] } };
const updated = { id: "t1", coverImage: "https://img.test/new" };

beforeEach(() => {
  vi.resetAllMocks();
  mockFindTrip.mockResolvedValue(trip);
  mockFindCover.mockResolvedValue("https://img.test/old");
  mockUpdateTrip.mockResolvedValue(updated);
  mockStore.mockResolvedValue("https://img.test/new");
});

describe("setTripCoverService", () => {
  it("lets any member set the cover, then drops the old one and tells the group", async () => {
    await expect(setTripCoverService(token, "t1", file)).resolves.toBe(updated);

    expect(mockFindTrip).toHaveBeenCalledWith("t1", "u1");
    expect(mockStore).toHaveBeenCalledWith(file, "cover");
    expect(mockFindCover).toHaveBeenCalledWith("tx", "t1");
    expect(mockUpdateTrip).toHaveBeenCalledWith("t1", { coverImage: "https://img.test/new" }, "tx");
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
    expect(mockPublish).toHaveBeenCalledWith({ type: "trip:updated", groupId: "g1", tripId: "t1", actorId: "u1" });
  });

  it("cleans up the new photo when it can't be saved", async () => {
    mockUpdateTrip.mockRejectedValue(new Error("db down"));

    await expect(setTripCoverService(token, "t1", file)).rejects.toThrow("db down");
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/new"]);
    expect(mockPublish).not.toHaveBeenCalled();
  });
});

describe("removeTripCoverService", () => {
  it("lets any member bring the landscape back", async () => {
    await removeTripCoverService(token, "t1");

    expect(mockUpdateTrip).toHaveBeenCalledWith("t1", { coverImage: null }, "tx");
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
    expect(mockPublish).toHaveBeenCalledOnce();
  });
});

describe.each([
  ["setting", () => setTripCoverService(token, "t1", file)],
  ["removing", () => removeTripCoverService(token, "t1")],
])("%s a trip's cover", (_, act) => {
  it.each([
    ["a missing trip", null, NotFoundError],
    ["someone who isn't a member", { ...trip, group: { ...trip.group, members: [] } }, ForbiddenError],
    ["the public demo group", { ...trip, group: { ...trip.group, code: "SAMPLE" } }, ForbiddenError],
  ])("is refused for %s before anything is stored", async (_who, found, error) => {
    mockFindTrip.mockResolvedValue(found);

    await expect(act()).rejects.toThrow(error);
    expect(mockStore).not.toHaveBeenCalled();
    expect(mockUpdateTrip).not.toHaveBeenCalled();
  });
});
