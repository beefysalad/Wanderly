import type { NotificationType } from "@prisma/client";
import type { Caller } from "@/src/lib/auth/caller";
import { asCaller } from "@/src/lib/auth/testCaller";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/src/lib/errors";


const mockCreateRow = vi.fn();
const mockList = vi.fn();
const mockFindById = vi.fn();
const mockMarkRead = vi.fn();
const mockMarkAll = vi.fn();
const mockCount = vi.fn();
vi.mock("./repository", () => ({
  createNotificationRow: (...a: unknown[]) => mockCreateRow(...a),
  listNotificationsByUser: (...a: unknown[]) => mockList(...a),
  findNotificationById: (...a: unknown[]) => mockFindById(...a),
  markNotificationRead: (...a: unknown[]) => mockMarkRead(...a),
  markAllNotificationsRead: (...a: unknown[]) => mockMarkAll(...a),
  countUnreadNotifications: (...a: unknown[]) => mockCount(...a),
}));

const mockPublishToUsers = vi.fn();
vi.mock("../realtime/publish", () => ({ publishToUsers: (...a: unknown[]) => mockPublishToUsers(...a) }));

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const {
  createNotificationService,
  getUnreadCountService,
  listNotificationsService,
  markAllNotificationsReadService,
  markNotificationReadService,
} = await import("./services");

let caller: Caller;
const base = { type: "expense_added" as NotificationType, title: "t", message: "m" };

beforeEach(() => {
  vi.clearAllMocks();
  caller = asCaller({ id: "u1" });
  mockCreateRow.mockResolvedValue({ id: "n1" });
});

describe("createNotificationService", () => {
  it("stores missing related ids as null and signals only the recipient, without the text", async () => {
    await createNotificationService("u2", base);

    expect(mockCreateRow).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "u2",
        relatedGroupId: null,
        relatedTripId: null,
        relatedExpenseId: null,
        relatedActivityId: null,
      }),
    );
    expect(mockPublishToUsers).toHaveBeenCalledWith(["u2"], { type: "notifications:changed" });
  });
});

describe("listNotificationsService", () => {
  it("computes hasMore from offset, page size and total", async () => {
    mockList.mockResolvedValue({ notifications: [{}, {}], total: 5 });

    const page = await listNotificationsService(caller, { limit: 2, offset: 0 });
    mockList.mockResolvedValue({ notifications: [{}], total: 5 });
    const last = await listNotificationsService(caller, { limit: 2, offset: 4 });

    expect(mockList).toHaveBeenCalledWith("u1", { limit: 2, offset: 4 });
    expect(page.hasMore).toBe(true);
    expect(last.hasMore).toBe(false);
  });
});

describe("markNotificationReadService", () => {
  it("reports a missing or someone else's notification as not found", async () => {
    mockFindById.mockResolvedValue(null);
    await expect(markNotificationReadService(caller, "n1")).rejects.toThrow(NotFoundError);

    mockFindById.mockResolvedValue({ id: "n1", userId: "other", read: false });
    await expect(markNotificationReadService(caller, "n1")).rejects.toThrow(NotFoundError);
    expect(mockMarkRead).not.toHaveBeenCalled();
  });

  it("returns an already-read notification without updating it", async () => {
    const already = { id: "n1", userId: "u1", read: true };
    mockFindById.mockResolvedValue(already);

    expect(await markNotificationReadService(caller, "n1")).toBe(already);
    expect(mockMarkRead).not.toHaveBeenCalled();
  });

  it("marks an unread notification as read", async () => {
    mockFindById.mockResolvedValue({ id: "n1", userId: "u1", read: false });
    mockMarkRead.mockResolvedValue({ id: "n1", read: true });

    expect(await markNotificationReadService(caller, "n1")).toEqual({ id: "n1", read: true });
  });
});

describe("bulk and count", () => {
  it("marks all read for the current user", async () => {
    mockMarkAll.mockResolvedValue({ count: 3 });

    expect(await markAllNotificationsReadService(caller)).toEqual({ count: 3 });
    expect(mockMarkAll).toHaveBeenCalledWith("u1");
  });

  it("returns the unread count", async () => {
    mockCount.mockResolvedValue(7);

    expect(await getUnreadCountService(caller)).toEqual({ count: 7 });
  });
});
