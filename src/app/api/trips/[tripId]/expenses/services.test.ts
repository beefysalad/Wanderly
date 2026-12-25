import type { Caller } from "@/src/lib/auth/caller";
import { asCaller } from "@/src/lib/auth/testCaller";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";

const mockVerifyTripAccess = vi.fn();
const mockVerifyGuestTripAccess = vi.fn();
const mockIsPublicDemoTrip = vi.fn();
vi.mock("../../access", () => ({
  isPublicDemoTrip: (...a: unknown[]) => mockIsPublicDemoTrip(...a),
  verifyTripAccess: (...a: unknown[]) => mockVerifyTripAccess(...a),
  // The list/getById handlers use the lean check; create/update/delete use the profile one for
  // notification text. Both resolve through the same mock here since the tests don't need to
  // tell them apart.
  verifyGuestTripAccess: (...a: unknown[]) => mockVerifyGuestTripAccess(...a),
}));

const mockFindUserIdByEmail = vi.fn();
vi.mock("../../repository", () => ({
  findUserIdByEmail: (...a: unknown[]) => mockFindUserIdByEmail(...a),
}));

const mockFindGroupOwnership = vi.fn();
vi.mock("../../../groups/repository", () => ({
  findGroupOwnership: (...a: unknown[]) => mockFindGroupOwnership(...a),
}));

const mockFindActivityById = vi.fn();
vi.mock("../activities/repository", () => ({
  findActivityById: (...a: unknown[]) => mockFindActivityById(...a),
}));

const mockDeleteUnused = vi.fn();
vi.mock("@/src/app/api/upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

const mockList = vi.fn();
const mockFindById = vi.fn();
const mockFindSummary = vi.fn();
const mockFindSplitUserIds = vi.fn();
const mockCreateRow = vi.fn();
const mockUpdateRow = vi.fn();
const mockDeleteRow = vi.fn();
vi.mock("./repository", () => ({
  listExpensesByTrip: (...a: unknown[]) => mockList(...a),
  findExpenseById: (...a: unknown[]) => mockFindById(...a),
  findExpenseSummary: (...a: unknown[]) => mockFindSummary(...a),
  findExpenseSplitUserIds: (...a: unknown[]) => mockFindSplitUserIds(...a),
  createExpenseRow: (...a: unknown[]) => mockCreateRow(...a),
  updateExpenseRow: (...a: unknown[]) => mockUpdateRow(...a),
  deleteExpenseRow: (...a: unknown[]) => mockDeleteRow(...a),
}));

const mockNotifyMembers = vi.fn();
vi.mock("../../../notifications/notifyMembers", () => ({
  notifyGroupMembers: (...a: unknown[]) => mockNotifyMembers(...a),
}));

const mockPublish = vi.fn();
vi.mock("../../../realtime/publish", () => ({ publishToGroup: (...a: unknown[]) => mockPublish(...a) }));

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const {
  createExpenseService,
  deleteExpenseService,
  getExpenseByIdService,
  listExpensesForGuestService,
  listExpensesService,
  updateExpenseService,
} = await import("./services");

let caller: Caller;
const user = { id: "u1", name: "Alice", email: "alice@x.com" };
const trip = { id: "t1", groupId: "g1", name: "Japan" };
const createBody = {
  paidBy: "alice@x.com",
  amount: 100,
  description: "Dinner",
  date: new Date("2026-10-01"),
  splitWith: ["bob@x.com", "Guest Gary", "ghost@x.com"],
};
const expenseRow = {
  id: "e1",
  amount: 100,
  description: "Old",
  date: new Date("2026-10-01"),
  paidBy: { id: "u1", email: "alice@x.com", name: "Alice" },
  tempPaidBy: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  caller = asCaller(user);
  mockVerifyTripAccess.mockResolvedValue({ trip });
  mockIsPublicDemoTrip.mockResolvedValue(false);
  mockFindGroupOwnership.mockResolvedValue({ createdById: "owner-1", name: "Crew" });
  mockFindUserIdByEmail.mockImplementation(async (email: string) =>
    email === "ghost@x.com" ? null : { id: `id-${email}` },
  );
  mockFindSplitUserIds.mockResolvedValue([]);
  mockNotifyMembers.mockResolvedValue(undefined);
});

describe("member list", () => {
  it("checks trip membership for a regular trip", async () => {
    mockList.mockResolvedValue([{ id: "e" }]);

    expect(await listExpensesService(caller, "t1")).toEqual([{ id: "e" }]);
    expect(mockVerifyTripAccess).toHaveBeenCalledWith(caller, "t1");
  });

  it("skips the membership check for the public demo trip", async () => {
    mockIsPublicDemoTrip.mockResolvedValue(true);
    mockList.mockResolvedValue([{ id: "e" }]);

    expect(await listExpensesService(caller, "t1")).toEqual([{ id: "e" }]);
    expect(mockVerifyTripAccess).not.toHaveBeenCalled();
  });

  it("does not list when the membership check fails", async () => {
    mockVerifyTripAccess.mockRejectedValue(new ForbiddenError("nope"));

    await expect(listExpensesService(caller, "t1")).rejects.toThrow(ForbiddenError);
    expect(mockList).not.toHaveBeenCalled();
  });
});

describe("guest list", () => {
  it("re-verifies the group code before listing", async () => {
    mockList.mockResolvedValue([]);

    await listExpensesForGuestService("g1", "t1");

    expect(mockVerifyGuestTripAccess).toHaveBeenCalledWith("g1", "t1");
  });
});

describe("getExpenseByIdService", () => {
  it("hides expenses from other trips as not found", async () => {
    mockFindById.mockResolvedValue({ id: "e1", tripId: "other" });

    await expect(getExpenseByIdService(caller, "t1", "e1")).rejects.toThrow(NotFoundError);
  });
});

describe("createExpenseService", () => {
  it("rejects an activity from another trip", async () => {
    mockFindActivityById.mockResolvedValue({ tripId: "other" });

    await expect(
      createExpenseService(caller, "t1", { ...createBody, activityId: "a1" }),
    ).rejects.toThrow(ValidationError);
    expect(mockCreateRow).not.toHaveBeenCalled();
  });

  it("resolves emails to users and keeps unknown emails and free text as names", async () => {
    mockCreateRow.mockResolvedValue(expenseRow);

    await createExpenseService(caller, "t1", createBody);

    expect(mockCreateRow).toHaveBeenCalledWith(
      expect.objectContaining({
        groupId: "g1",
        paidById: "id-alice@x.com",
        tempPaidBy: null,
        createdById: "u1",
        paymentMethod: null,
        splits: [
          { userId: "id-bob@x.com", tempName: null },
          { userId: null, tempName: "Guest Gary" },
          { userId: null, tempName: "ghost@x.com" },
        ],
      }),
    );
  });

  it("stores a guest payer by name, maps cash to null and other methods through", async () => {
    mockCreateRow.mockResolvedValue({ ...expenseRow, paidBy: null, tempPaidBy: "Gary" });

    await createExpenseService(caller, "t1", { ...createBody, paidBy: "Gary", paymentMethod: "cash" });
    await createExpenseService(caller, "t1", { ...createBody, paymentMethod: "gcash" });

    expect(mockCreateRow.mock.calls[0][0]).toMatchObject({ paidById: null, tempPaidBy: "Gary", paymentMethod: null });
    expect(mockCreateRow.mock.calls[1][0]).toMatchObject({ paymentMethod: "gcash" });
  });

  it("notifies others, and names the person who added it (not the payer) in the live update", async () => {
    mockCreateRow.mockResolvedValue({ ...expenseRow, paidBy: null, tempPaidBy: "Gary" });

    await createExpenseService(caller, "t1", createBody);

    expect(mockNotifyMembers).toHaveBeenCalledWith(
      "g1",
      "u1",
      expect.objectContaining({ message: "Alice added expense 'Dinner' (₱100.00) to Japan" }),
    );
    expect(mockPublish).toHaveBeenCalledWith({
      type: "expense:created",
      groupId: "g1",
      tripId: "t1",
      itemId: "e1",
      actorId: "u1",
    });
  });
});

describe("updateExpenseService", () => {
  const before = { id: "e1", tripId: "t1", paidById: "u1", description: "Old", amount: 50 };

  beforeEach(() => {
    mockFindSummary.mockResolvedValue(before);
    mockUpdateRow.mockResolvedValue(expenseRow);
  });

  it("throws NotFoundError for an expense from another trip", async () => {
    mockFindSummary.mockResolvedValue({ ...before, tripId: "other" });

    await expect(updateExpenseService(caller, "t1", "e1", { description: "x" })).rejects.toThrow(NotFoundError);
    expect(mockUpdateRow).not.toHaveBeenCalled();
  });

  it("deletes the old QR code only when the update changes it", async () => {
    mockFindSummary.mockResolvedValue({ ...before, qrImage: "https://img.test/old" });

    await updateExpenseService(caller, "t1", "e1", { category: "food" });
    await updateExpenseService(caller, "t1", "e1", { qrImage: "https://img.test/old" });
    expect(mockDeleteUnused).not.toHaveBeenCalled();

    await updateExpenseService(caller, "t1", "e1", { qrImage: null });
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
  });

  it("can switch the payment method to cash (stored as null) and unlink the activity", async () => {
    await updateExpenseService(caller, "t1", "e1", { paymentMethod: "cash", activityId: "" });

    expect(mockUpdateRow).toHaveBeenCalledWith("e1", { paymentMethod: null, activityId: null });
    expect(mockFindActivityById).not.toHaveBeenCalled();
  });

  it("replaces splits only when splitWith is provided (empty list clears them)", async () => {
    await updateExpenseService(caller, "t1", "e1", { splitWith: [] });
    await updateExpenseService(caller, "t1", "e1", { category: "food" });

    expect(mockUpdateRow.mock.calls[0][1]).toEqual({ splits: [] });
    expect(mockUpdateRow.mock.calls[1][1]).not.toHaveProperty("splits");
  });

  it("does not notify for changes other than description/amount, but still broadcasts them", async () => {
    await updateExpenseService(caller, "t1", "e1", { category: "food" });

    expect(mockNotifyMembers).not.toHaveBeenCalled();
    expect(mockPublish).toHaveBeenCalledTimes(1);
  });

  it("notifies with the post-update description and amount on a significant change", async () => {
    await updateExpenseService(caller, "t1", "e1", { amount: 75 });

    // expenseRow (the row updateExpenseRow returns) has amount 100 — the notification
    // must quote that, not the pre-update amount of 50 or the request's 75.
    expect(mockNotifyMembers).toHaveBeenCalledWith(
      "g1",
      "u1",
      expect.objectContaining({ message: "Alice updated expense 'Old' (₱100.00) in Japan" }),
    );
    expect(mockPublish).toHaveBeenCalledTimes(1);
  });

  it("removes payment status and log for members dropped from the split", async () => {
    mockFindSplitUserIds.mockResolvedValue(["id-bob@x.com", "id-cara@x.com"]);

    await updateExpenseService(caller, "t1", "e1", { splitWith: ["bob@x.com"] });

    expect(mockUpdateRow).toHaveBeenCalledWith(
      "e1",
      expect.objectContaining({ removedMemberIds: ["id-cara@x.com"] }),
    );
  });

  it("does not diff splits when splitWith isn't part of the update", async () => {
    mockFindSplitUserIds.mockResolvedValue(["id-bob@x.com"]);

    await updateExpenseService(caller, "t1", "e1", { category: "food" });

    expect(mockFindSplitUserIds).not.toHaveBeenCalled();
    expect(mockUpdateRow.mock.calls[0][1]).not.toHaveProperty("removedMemberIds");
  });

  it("stays silent when the previous amount was zero", async () => {
    mockFindSummary.mockResolvedValue({ ...before, amount: 0 });

    await updateExpenseService(caller, "t1", "e1", { description: "x" });

    expect(mockNotifyMembers).not.toHaveBeenCalled();
    expect(mockPublish).toHaveBeenCalledTimes(1);
  });
});

describe("deleteExpenseService", () => {
  it("deletes first, then announces it, without relatedExpenseId", async () => {
    mockFindSummary.mockResolvedValue({
      id: "e1",
      tripId: "t1",
      description: "Dinner",
      amount: 100,
      createdById: "u1",
      qrImage: "https://img.test/qr",
    });
    const order: string[] = [];
    mockNotifyMembers.mockImplementation(async () => void order.push("notify"));
    mockDeleteRow.mockImplementationOnce(async () => void order.push("delete"));
    mockPublish.mockImplementationOnce(() => void order.push("publish"));

    await deleteExpenseService(caller, "t1", "e1");

    expect(order).toEqual(["delete", "publish", "notify"]);
    expect(mockDeleteUnused).toHaveBeenCalledWith(["https://img.test/qr"]);
    expect(mockNotifyMembers.mock.calls[0][2]).not.toHaveProperty("relatedExpenseId");
    expect(mockPublish).toHaveBeenCalledWith({
      type: "expense:deleted",
      groupId: "g1",
      tripId: "t1",
      itemId: "e1",
      actorId: "u1",
    });
  });

  it("announces nothing when the delete fails", async () => {
    mockFindSummary.mockResolvedValue({ id: "e1", tripId: "t1", description: "Dinner", amount: 100, createdById: "u1" });
    mockDeleteRow.mockRejectedValueOnce(new Error("db down"));

    await expect(deleteExpenseService(caller, "t1", "e1")).rejects.toThrow("db down");
    expect(mockDeleteUnused).not.toHaveBeenCalled();
    expect(mockPublish).not.toHaveBeenCalled();
    expect(mockNotifyMembers).not.toHaveBeenCalled();
  });

  it("throws NotFoundError when missing", async () => {
    mockFindSummary.mockResolvedValue(null);

    await expect(deleteExpenseService(caller, "t1", "e1")).rejects.toThrow(NotFoundError);
    expect(mockDeleteRow).not.toHaveBeenCalled();
  });
});

describe("expense edit/delete permissions", () => {
  const summary = (over = {}) => ({
    id: "e1",
    tripId: "t1",
    paidById: "payer-1",
    createdById: "creator-1",
    description: "Dinner",
    amount: 100,
    ...over,
  });

  beforeEach(() => {
    mockUpdateRow.mockResolvedValue(expenseRow);
  });

  it("rejects update and delete by a member who is neither creator, payer nor owner", async () => {
    mockFindSummary.mockResolvedValue(summary());

    await expect(updateExpenseService(caller, "t1", "e1", { description: "x" })).rejects.toThrow(
      ForbiddenError,
    );
    await expect(deleteExpenseService(caller, "t1", "e1")).rejects.toThrow(ForbiddenError);
    expect(mockUpdateRow).not.toHaveBeenCalled();
    expect(mockDeleteRow).not.toHaveBeenCalled();
  });

  it("allows the creator, the payer and the group owner", async () => {
    for (const actor of ["creator-1", "payer-1", "owner-1"]) {
      caller = asCaller({ ...user, id: actor });
      mockVerifyTripAccess.mockResolvedValue({ trip });
      mockFindSummary.mockResolvedValue(summary());

      await expect(
        updateExpenseService(caller, "t1", "e1", { category: "food" }),
      ).resolves.toBeDefined();
    }
  });
});
