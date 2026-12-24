import { beforeEach, describe, expect, it, vi } from "vitest";

const mockListMembers = vi.fn();
vi.mock("../groups/repository", () => ({
  listGroupMembersForNotify: (...a: unknown[]) => mockListMembers(...a),
}));

const mockCreateNotificationRows = vi.fn();
vi.mock("./repository", () => ({
  createNotificationRows: (...a: unknown[]) => mockCreateNotificationRows(...a),
}));

const mockPublishToUsers = vi.fn();
vi.mock("../realtime/publish", () => ({ publishToUsers: (...a: unknown[]) => mockPublishToUsers(...a) }));

vi.mock("@/src/lib/logger", () => ({ logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn() } }));

const { notifyGroupMembers } = await import("./notifyMembers");

const notification = { type: "expense_added", title: "t", message: "m" } as never;

beforeEach(() => {
  vi.clearAllMocks();
  mockListMembers.mockResolvedValue([{ userId: "u1" }, { userId: "u2" }, { userId: "u3" }]);
  mockCreateNotificationRows.mockResolvedValue([]);
});

describe("notifyGroupMembers", () => {
  it("batches the DB insert into a single call for every recipient, excluding the caller", async () => {
    await notifyGroupMembers("g1", "u1", notification);

    expect(mockCreateNotificationRows).toHaveBeenCalledTimes(1);
    expect(mockCreateNotificationRows.mock.calls[0][0]).toEqual([
      expect.objectContaining({ userId: "u2", relatedGroupId: "g1" }),
      expect.objectContaining({ userId: "u3", relatedGroupId: "g1" }),
    ]);
  });

  it("signals every recipient at once, without the notification's text", async () => {
    await notifyGroupMembers("g1", "u1", notification);

    expect(mockPublishToUsers).toHaveBeenCalledTimes(1);
    expect(mockPublishToUsers).toHaveBeenCalledWith(["u2", "u3"], { type: "notifications:changed" });
  });

  it("is a no-op when every member is excluded", async () => {
    mockListMembers.mockResolvedValue([{ userId: "u1" }]);

    await notifyGroupMembers("g1", "u1", notification);

    expect(mockCreateNotificationRows).not.toHaveBeenCalled();
    expect(mockPublishToUsers).not.toHaveBeenCalled();
  });

  it("signals nobody, and doesn't throw, when the insert fails", async () => {
    mockCreateNotificationRows.mockRejectedValue(new Error("boom"));

    await expect(notifyGroupMembers("g1", "u1", notification)).resolves.toBeUndefined();
    expect(mockPublishToUsers).not.toHaveBeenCalled();
  });

  it("doesn't turn a finished delete into an error when the member lookup fails", async () => {
    mockListMembers.mockRejectedValue(new Error("db down"));

    await expect(notifyGroupMembers("g1", "u1", notification)).resolves.toBeUndefined();
  });
});
