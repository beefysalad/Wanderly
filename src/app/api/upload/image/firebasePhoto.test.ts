import { beforeEach, expect, it, vi } from "vitest";

const mockGetUser = vi.fn();
const mockUpdateUser = vi.fn();
vi.mock("@/src/lib/firebase-admin", () => ({
  userAuth: { getUser: (...a: unknown[]) => mockGetUser(...a), updateUser: (...a: unknown[]) => mockUpdateUser(...a) },
}));

const { swapFirebasePhoto } = await import("./firebasePhoto");

beforeEach(() => vi.resetAllMocks());

it("swaps the photo only while it is still the expected one", async () => {
  mockGetUser.mockResolvedValue({ photoURL: "old" });
  await swapFirebasePhoto("f1", "old", "new");
  expect(mockUpdateUser).toHaveBeenCalledExactlyOnceWith("f1", { photoURL: "new" });

  await swapFirebasePhoto("f1", "something else", "new");
  expect(mockUpdateUser).toHaveBeenCalledOnce();
});

it("clears the photo when there is none to go back to", async () => {
  mockGetUser.mockResolvedValue({ photoURL: "old" });
  await swapFirebasePhoto("f1", "old", null);
  expect(mockUpdateUser).toHaveBeenCalledWith("f1", { photoURL: null });
});

it("skips people Firebase doesn't have, and passes on other errors", async () => {
  mockGetUser.mockRejectedValueOnce({ code: "auth/user-not-found" });
  await expect(swapFirebasePhoto("f1", "old", "new")).resolves.toBeUndefined();

  mockGetUser.mockRejectedValueOnce(new Error("offline"));
  await expect(swapFirebasePhoto("f1", "old", "new")).rejects.toThrow("offline");
});
