import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";

const mockFindGroup = vi.fn();
const mockUpdateGroup = vi.fn();
vi.mock("../../repository", () => ({
  findGroupWithMembership: (...a: unknown[]) => mockFindGroup(...a),
  updateGroupRow: (...a: unknown[]) => mockUpdateGroup(...a),
}));

vi.mock("../../../sync/syncService", () => ({ syncUserToDatabaseService: async () => ({ id: "u1" }) }));

const mockPublish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => mockPublish(...a) }));

const mockStore = vi.fn();
vi.mock("@/src/lib/store-image", () => ({ storeImage: (...a: unknown[]) => mockStore(...a) }));

const mockDeleteUnused = vi.fn();
vi.mock("@/src/app/api/upload/image/unused", () => ({
  deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a),
}));

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { removeGroupCoverService, setGroupCoverService } = await import("./services");

const token = { uid: "f1" } as DecodedIdToken;
const file = new File([new Uint8Array(3)], "beach.jpg", { type: "image/jpeg" });
const group = { id: "g1", code: "ABC123", createdById: "someone-else", coverImage: "https://img.test/old", members: [{ role: "member" }] };
const updated = { id: "g1", coverImage: "https://img.test/new" };

beforeEach(() => {
  vi.resetAllMocks();
  mockFindGroup.mockResolvedValue(group);
  mockUpdateGroup.mockResolvedValue(updated);
  mockStore.mockResolvedValue("https://img.test/new");
});

describe("setGroupCoverService", () => {
  it("lets an ordinary member set the cover, then drops the old one and tells the group", async () => {
    await expect(setGroupCoverService(token, "g1", file)).resolves.toBe(updated);

    expect(mockFindGroup).toHaveBeenCalledWith("g1", "u1");
    expect(mockStore).toHaveBeenCalledWith(file, "cover");
    expect(mockUpdateGroup).toHaveBeenCalledWith("g1", { coverImage: "https://img.test/new" });
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
    expect(mockPublish).toHaveBeenCalledWith({ type: "group:updated", groupId: "g1", actorId: "u1" });
  });

  it("cleans up the new photo when it can't be saved", async () => {
    mockUpdateGroup.mockRejectedValue(new Error("db down"));

    await expect(setGroupCoverService(token, "g1", file)).rejects.toThrow("db down");
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/new"]);
    expect(mockPublish).not.toHaveBeenCalled();
  });
});

describe("removeGroupCoverService", () => {
  it("lets an ordinary member bring the landscape back", async () => {
    mockUpdateGroup.mockResolvedValue({ id: "g1", coverImage: null });
    await removeGroupCoverService(token, "g1");

    expect(mockUpdateGroup).toHaveBeenCalledWith("g1", { coverImage: null });
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
    expect(mockPublish).toHaveBeenCalledOnce();
  });
});

describe.each([
  ["setting", () => setGroupCoverService(token, "g1", file)],
  ["removing", () => removeGroupCoverService(token, "g1")],
])("%s a cover", (_, act) => {
  it.each([
    ["a missing group", null, NotFoundError],
    ["someone who isn't a member", { ...group, members: [] }, ForbiddenError],
    ["the public demo group", { ...group, code: "SAMPLE" }, ForbiddenError],
  ])("is refused for %s before anything is stored", async (_who, found, error) => {
    mockFindGroup.mockResolvedValue(found);

    await expect(act()).rejects.toThrow(error);
    expect(mockStore).not.toHaveBeenCalled();
    expect(mockUpdateGroup).not.toHaveBeenCalled();
  });
});
