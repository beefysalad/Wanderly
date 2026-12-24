import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";

const mockLoggerInfo = vi.fn();
vi.mock("@/src/lib/logger", () => ({
  logger: { info: (...a: unknown[]) => mockLoggerInfo(...a), warn: vi.fn(), error: vi.fn() },
}));

const mockDeleteUnused = vi.fn();
vi.mock("../upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

const mockListGroupImages = vi.fn();
const mockFindGroupById = vi.fn();
const mockFindGroupCodeLookup = vi.fn();
const mockFindGroupOwnership = vi.fn();
const mockFindGroupMembership = vi.fn();
const mockFindGroupWithMembership = vi.fn();
const mockListGroupMemberIds = vi.fn();
const mockListGroupMembershipsForUser = vi.fn();
const mockCreateGroupRow = vi.fn();
const mockAddGroupMember = vi.fn();
const mockRemoveGroupMember = vi.fn();
const mockUpdateGroupRow = vi.fn();
const mockDeleteGroupRow = vi.fn();

vi.mock("./repository", () => ({
  listGroupImages: (...a: unknown[]) => mockListGroupImages(...a),
  findGroupById: (...a: unknown[]) => mockFindGroupById(...a),
  findGroupCodeLookup: (...a: unknown[]) => mockFindGroupCodeLookup(...a),
  findGroupOwnership: (...a: unknown[]) => mockFindGroupOwnership(...a),
  findGroupMembership: (...a: unknown[]) => mockFindGroupMembership(...a),
  findGroupWithMembership: (...a: unknown[]) => mockFindGroupWithMembership(...a),
  listGroupMemberIds: (...a: unknown[]) => mockListGroupMemberIds(...a),
  listGroupMembershipsForUser: (...a: unknown[]) => mockListGroupMembershipsForUser(...a),
  createGroupRow: (...a: unknown[]) => mockCreateGroupRow(...a),
  addGroupMember: (...a: unknown[]) => mockAddGroupMember(...a),
  removeGroupMember: (...a: unknown[]) => mockRemoveGroupMember(...a),
  updateGroupRow: (...a: unknown[]) => mockUpdateGroupRow(...a),
  deleteGroupRow: (...a: unknown[]) => mockDeleteGroupRow(...a),
}));

const mockSyncUserToDatabaseService = vi.fn();
vi.mock("../sync/syncService", () => ({
  syncUserToDatabaseService: (...a: unknown[]) => mockSyncUserToDatabaseService(...a),
}));

const mockNotifyGroupMembers = vi.fn();
vi.mock("../notifications/notifyMembers", () => ({
  notifyGroupMembers: (...a: unknown[]) => mockNotifyGroupMembers(...a),
}));

const mockGenerateGroupCode = vi.fn();
vi.mock("./groupCode", () => ({
  generateGroupCode: (...a: unknown[]) => mockGenerateGroupCode(...a),
}));

const mockPublishToGroup = vi.fn();
const mockPublishGroupDeleted = vi.fn();
const mockPublishToUsers = vi.fn();
vi.mock("../realtime/publish", () => ({
  publishToGroup: (...a: unknown[]) => mockPublishToGroup(...a),
  publishGroupDeleted: (...a: unknown[]) => mockPublishGroupDeleted(...a),
  publishToUsers: (...a: unknown[]) => mockPublishToUsers(...a),
}));

const {
  createGroupService,
  deleteGroupService,
  getGroupByIdForGuestService,
  getGroupByIdService,
  joinGroupService,
  leaveGroupService,
  listGroupsService,
  updateGroupService,
  validateGroupCodeService,
} = await import("./services");

const token = { uid: "firebase-1" } as DecodedIdToken;
const user = { id: "user-1", name: "Alice", email: "alice@example.com" };

beforeEach(() => {
  vi.clearAllMocks();
  mockSyncUserToDatabaseService.mockResolvedValue(user);
  mockNotifyGroupMembers.mockResolvedValue(undefined);
});

describe("createGroupService", () => {
  it("generates a code, creates the group with the creator as admin, and returns it", async () => {
    mockGenerateGroupCode.mockReturnValue("ABC123");
    mockCreateGroupRow.mockResolvedValue({ id: "group-1", code: "ABC123" });

    const result = await createGroupService(token, {
      name: "Trip Squad",
      colorScheme: "blue",
      emoji: "✈️",
    });

    expect(mockCreateGroupRow).toHaveBeenCalledWith({
      name: "Trip Squad",
      code: "ABC123",
      colorScheme: "blue",
      emoji: "✈️",
      createdById: "user-1",
    });
    expect(result).toEqual({ id: "group-1", code: "ABC123" });
  });

  const input = { name: "Trip Squad", colorScheme: "blue", emoji: null };

  it("draws a new code when another group already has the first one", async () => {
    mockGenerateGroupCode.mockReturnValueOnce("TAKEN2").mockReturnValueOnce("FREE22");
    mockCreateGroupRow.mockRejectedValueOnce({ code: "P2002" }).mockResolvedValueOnce({ id: "group-1" });

    await expect(createGroupService(token, input)).resolves.toEqual({ id: "group-1" });
    expect(mockCreateGroupRow.mock.calls.map(([row]) => row.code)).toEqual(["TAKEN2", "FREE22"]);
  });

  it("gives up after five taken codes, and doesn't retry other errors", async () => {
    mockCreateGroupRow.mockReset().mockRejectedValue({ code: "P2002" });
    await expect(createGroupService(token, input)).rejects.toEqual({ code: "P2002" });
    expect(mockCreateGroupRow).toHaveBeenCalledTimes(5);

    mockCreateGroupRow.mockReset().mockRejectedValue(new Error("db down"));
    await expect(createGroupService(token, input)).rejects.toThrow("db down");
    expect(mockCreateGroupRow).toHaveBeenCalledTimes(1);
  });
});

describe("joinGroupService", () => {
  it("refuses to join the read-only demo trip", async () => {
    await expect(joinGroupService(token, "SAMPLE")).rejects.toMatchObject({ status: 403 });
    expect(mockSyncUserToDatabaseService).not.toHaveBeenCalled();
    expect(mockFindGroupCodeLookup).not.toHaveBeenCalled();
    expect(mockAddGroupMember).not.toHaveBeenCalled();
  });

  it("throws NotFoundError when the code doesn't match a group", async () => {
    mockFindGroupCodeLookup.mockResolvedValue(null);

    await expect(joinGroupService(token, "NOPE")).rejects.toThrow(NotFoundError);
  });

  it("throws ValidationError when the user is already a member", async () => {
    mockFindGroupCodeLookup.mockResolvedValue({ id: "group-1", name: "Trip Squad", code: "ABC123" });
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "user-1" });

    await expect(joinGroupService(token, "ABC123")).rejects.toThrow(ValidationError);
    expect(mockAddGroupMember).not.toHaveBeenCalled();
  });

  it("adds the member and notifies the rest of the group, excluding the joiner", async () => {
    mockFindGroupCodeLookup.mockResolvedValue({ id: "group-1", name: "Trip Squad", code: "ABC123" });
    mockFindGroupMembership.mockResolvedValue(null);
    mockFindGroupById.mockResolvedValue({ id: "group-1", name: "Trip Squad" });

    await joinGroupService(token, "ABC123");

    expect(mockAddGroupMember).toHaveBeenCalledWith("group-1", "user-1", "member");
    expect(mockNotifyGroupMembers).toHaveBeenCalledTimes(1);
    expect(mockNotifyGroupMembers).toHaveBeenCalledWith(
      "group-1",
      "user-1",
      expect.objectContaining({ message: expect.stringContaining("Trip Squad") }),
    );
  });
});

describe("listGroupsService", () => {
  it("maps memberships to their groups", async () => {
    mockListGroupMembershipsForUser.mockResolvedValue([
      { group: { id: "group-1" } },
      { group: { id: "group-2" } },
    ]);

    const result = await listGroupsService(token);

    expect(mockListGroupMembershipsForUser).toHaveBeenCalledWith("user-1");
    expect(result).toEqual([{ id: "group-1" }, { id: "group-2" }]);
  });
});

describe("getGroupByIdService", () => {
  it("throws ForbiddenError when the user isn't a member", async () => {
    mockFindGroupMembership.mockResolvedValue(null);

    await expect(getGroupByIdService(token, "group-1")).rejects.toThrow(ForbiddenError);
  });

  it("throws NotFoundError when the membership exists but the group doesn't", async () => {
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "user-1" });
    mockFindGroupById.mockResolvedValue(null);

    await expect(getGroupByIdService(token, "group-1")).rejects.toThrow(NotFoundError);
  });

  it("returns the group when membership and group both exist", async () => {
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "user-1" });
    mockFindGroupById.mockResolvedValue({ id: "group-1" });

    const result = await getGroupByIdService(token, "group-1");

    expect(result).toEqual({ id: "group-1" });
  });
});

describe("leaveGroupService", () => {
  it("throws ForbiddenError when the user isn't a member", async () => {
    mockFindGroupMembership.mockResolvedValue(null);

    await expect(leaveGroupService(token, "group-1")).rejects.toThrow(ForbiddenError);
  });

  it("throws ValidationError when the creator tries to leave", async () => {
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "user-1" });
    mockFindGroupOwnership.mockResolvedValue({ createdById: "user-1", name: "Trip Squad" });

    await expect(leaveGroupService(token, "group-1")).rejects.toThrow(ValidationError);
    expect(mockRemoveGroupMember).not.toHaveBeenCalled();
  });

  it("removes the membership and notifies the rest of the group when a non-creator leaves", async () => {
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "user-1" });
    mockFindGroupOwnership.mockResolvedValue({ createdById: "someone-else", name: "Trip Squad" });

    await leaveGroupService(token, "group-1");

    // The group hears that it changed; the leaver's other tabs hear that they're out.
    expect(mockPublishToGroup).toHaveBeenCalledWith({ type: "group:updated", groupId: "group-1", actorId: "user-1" });
    expect(mockPublishToUsers).toHaveBeenCalledWith(["user-1"], {
      type: "group:left",
      groupId: "group-1",
      actorId: "user-1",
    });
    expect(mockRemoveGroupMember).toHaveBeenCalledWith("group-1", "user-1");
    expect(mockNotifyGroupMembers).toHaveBeenCalledTimes(1);
    expect(mockNotifyGroupMembers).toHaveBeenCalledWith(
      "group-1",
      "user-1",
      expect.objectContaining({ message: expect.stringContaining("Trip Squad") }),
    );
  });
});

describe("deleteGroupService", () => {
  it("throws ForbiddenError when the user isn't the creator", async () => {
    mockFindGroupOwnership.mockResolvedValue({ createdById: "someone-else" });

    await expect(deleteGroupService(token, "group-1")).rejects.toThrow(ForbiddenError);
    expect(mockDeleteGroupRow).not.toHaveBeenCalled();
  });

  it("deletes the group when the user is the creator", async () => {
    mockFindGroupOwnership.mockResolvedValue({ createdById: "user-1" });
    const order: string[] = [];
    mockListGroupMemberIds.mockImplementationOnce(async () => {
      order.push("read members");
      return ["user-1", "user-2"];
    });
    mockListGroupImages.mockImplementationOnce(async () => {
      order.push("read images");
      return ["https://img.test/cover"];
    });
    mockDeleteGroupRow.mockImplementationOnce(async () => void order.push("delete"));

    await deleteGroupService(token, "group-1");

    expect(mockDeleteGroupRow).toHaveBeenCalledWith("group-1");
    // The memberships and images go with the group, so they have to be read before it.
    expect(order).toEqual(["read members", "read images", "delete"]);
    expect(mockListGroupImages).toHaveBeenCalledWith(["group-1"]);
    expect(mockDeleteUnused).toHaveBeenCalledWith(["https://img.test/cover"]);
    expect(mockPublishGroupDeleted).toHaveBeenCalledWith("group-1", ["user-1", "user-2"], "user-1");
  });

  it("announces nothing when the delete fails", async () => {
    mockFindGroupOwnership.mockResolvedValue({ createdById: "user-1" });
    mockListGroupMemberIds.mockResolvedValue(["user-1"]);
    mockDeleteGroupRow.mockRejectedValueOnce(new Error("db down"));

    await expect(deleteGroupService(token, "group-1")).rejects.toThrow("db down");
    expect(mockPublishGroupDeleted).not.toHaveBeenCalled();
    expect(mockDeleteUnused).not.toHaveBeenCalled();
  });
});

describe("updateGroupService", () => {
  it("throws ForbiddenError when the user is a member but neither creator nor admin", async () => {
    mockFindGroupWithMembership.mockResolvedValue({
      createdById: "someone-else",
      members: [{ userId: "user-1", role: "member" }],
    });

    await expect(
      updateGroupService(token, "group-1", { name: "New Name" }),
    ).rejects.toThrow(ForbiddenError);
  });

  it("allows an admin member (non-creator) to update", async () => {
    mockFindGroupWithMembership.mockResolvedValue({
      createdById: "someone-else",
      members: [{ userId: "user-1", role: "admin" }],
    });
    mockUpdateGroupRow.mockResolvedValue({ id: "group-1", name: "New Name" });

    const result = await updateGroupService(token, "group-1", { name: "New Name" });

    expect(mockUpdateGroupRow).toHaveBeenCalledWith("group-1", { name: "New Name" });
    expect(result).toEqual({ id: "group-1", name: "New Name" });
  });
});

describe("getGroupByIdForGuestService", () => {
  it("throws ForbiddenError when the guest's token is for a different group", async () => {
    mockFindGroupById.mockResolvedValue({ id: "group-1", code: "ABC123" });

    await expect(getGroupByIdForGuestService("other-group", "group-1")).rejects.toThrow(
      ForbiddenError,
    );
  });

  it("throws ForbiddenError when there is no guest token and the group is not the demo", async () => {
    mockFindGroupById.mockResolvedValue({ id: "group-1", code: "ABC123" });

    await expect(getGroupByIdForGuestService(undefined, "group-1")).rejects.toThrow(
      ForbiddenError,
    );
  });

  it("returns the public demo group to any caller, with or without a guest token", async () => {
    mockFindGroupById.mockResolvedValue({ id: "demo-group", code: "SAMPLE" });

    await expect(getGroupByIdForGuestService(undefined, "demo-group")).resolves.toEqual({
      id: "demo-group",
      code: "SAMPLE",
    });
    await expect(getGroupByIdForGuestService("other-group", "demo-group")).resolves.toEqual({
      id: "demo-group",
      code: "SAMPLE",
    });
  });

  it("throws NotFoundError when the group doesn't exist", async () => {
    mockFindGroupById.mockResolvedValue(null);

    await expect(getGroupByIdForGuestService("group-1", "group-1")).rejects.toThrow(
      NotFoundError,
    );
  });

  it("returns the group when the token is for that group", async () => {
    mockFindGroupById.mockResolvedValue({ id: "group-1", code: "ABC123" });

    const result = await getGroupByIdForGuestService("group-1", "group-1");

    expect(result).toEqual({ id: "group-1", code: "ABC123" });
  });
});

describe("validateGroupCodeService", () => {
  it("throws NotFoundError when no group matches the code", async () => {
    mockFindGroupCodeLookup.mockResolvedValue(null);

    await expect(validateGroupCodeService("NOPE")).rejects.toThrow(NotFoundError);
  });

  it("returns the group lookup when found", async () => {
    mockFindGroupCodeLookup.mockResolvedValue({ id: "group-1", name: "Trip Squad", code: "ABC123" });

    const result = await validateGroupCodeService("ABC123");

    expect(result).toEqual({ id: "group-1", name: "Trip Squad", code: "ABC123" });
  });

  it("does not log the group code it was asked to validate", async () => {
    mockFindGroupCodeLookup.mockResolvedValue({ id: "group-1", name: "Trip Squad", code: "ABC123" });
    mockLoggerInfo.mockClear();

    await validateGroupCodeService("ABC123");

    expect(JSON.stringify(mockLoggerInfo.mock.calls)).not.toContain("ABC123");
  });
});
