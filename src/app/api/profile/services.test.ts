import type { DecodedIdToken } from "firebase-admin/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/src/lib/errors";

const mockUpdateUser = vi.fn();
const mockGetUser = vi.fn();

vi.mock("@/src/lib/firebase-admin", () => ({
  userAuth: {
    updateUser: (...args: unknown[]) => mockUpdateUser(...args),
    getUser: (...args: unknown[]) => mockGetUser(...args),
  },
}));

const mockSyncUserToDatabaseService = vi.fn();
vi.mock("../sync/syncService", () => ({
  syncUserToDatabaseService: (...args: unknown[]) =>
    mockSyncUserToDatabaseService(...args),
}));

const mockDeleteUnused = vi.fn();
vi.mock("../upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

const mockFindUserImage = vi.fn();
const mockUpdateUserMetadataByFirebaseId = vi.fn();
vi.mock("./repository", () => ({
  findUserImage: (...args: unknown[]) => mockFindUserImage(...args),
  updateUserMetadataByFirebaseId: (...args: unknown[]) =>
    mockUpdateUserMetadataByFirebaseId(...args),
}));

const { getProfileService, updatePasswordService, updateProfileService } =
  await import("./services");

const decodedToken = {
  uid: "user-1",
  email: "user@example.com",
} as DecodedIdToken;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "test-key");
  vi.stubEnv("ADMIN_EMAILS", "");
  vi.stubEnv("ADMIN_UIDS", "");
  vi.stubGlobal("fetch", vi.fn());
});

describe("getProfileService", () => {
  it("syncs without forcing", async () => {
    mockSyncUserToDatabaseService.mockResolvedValue({ id: "user-1" });

    const result = await getProfileService(decodedToken);

    expect(mockSyncUserToDatabaseService).toHaveBeenCalledWith(decodedToken, false);
    expect(result).toEqual({ id: "user-1", isAdmin: false });
  });

  it("marks an account on the admin allowlist, but only with a verified email", async () => {
    vi.stubEnv("ADMIN_EMAILS", "user@example.com");
    mockSyncUserToDatabaseService.mockResolvedValue({ id: "user-1" });

    expect((await getProfileService(decodedToken)).isAdmin).toBe(false);
    expect((await getProfileService({ ...decodedToken, email_verified: true })).isAdmin).toBe(true);
  });
});

describe("updateProfileService", () => {
  beforeEach(() => {
    mockSyncUserToDatabaseService.mockResolvedValue({ id: "user-1" });
    mockUpdateUserMetadataByFirebaseId.mockResolvedValue({ id: "user-1", bio: "Hello" });
  });

  it("saves the name and photo to Firebase, then refreshes the database row from it", async () => {
    const photoURL = "https://res.cloudinary.com/demo/x.jpg";
    await updateProfileService(decodedToken, { name: "New Name", photoURL });

    expect(mockUpdateUser).toHaveBeenCalledWith("user-1", { displayName: "New Name", photoURL });
    expect(mockSyncUserToDatabaseService).toHaveBeenCalledWith(decodedToken, true);
    expect(mockUpdateUserMetadataByFirebaseId).not.toHaveBeenCalled();
  });

  it("deletes the old photo once the new one is saved", async () => {
    mockFindUserImage.mockResolvedValue("https://img.test/old");
    mockSyncUserToDatabaseService.mockImplementation(async () => {
      expect(mockFindUserImage).toHaveBeenCalledWith("user-1");
      expect(mockDeleteUnused).not.toHaveBeenCalled();
      return { id: "user-1" };
    });

    await updateProfileService(decodedToken, { photoURL: "" });

    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
  });

  it("deletes no photo when the photo isn't part of the update, or saving fails", async () => {
    await updateProfileService(decodedToken, { name: "New Name" });
    mockUpdateUser.mockRejectedValueOnce(new Error("firebase down"));
    await expect(updateProfileService(decodedToken, { photoURL: "" })).rejects.toThrow("firebase down");

    expect(mockDeleteUnused).not.toHaveBeenCalled();
  });

  it("saves database-only fields without touching Firebase", async () => {
    const fields = { bio: "Hello", hasCompletedOnboarding: true, lastSeenWhatsNew: "v2", referralSource: null };
    const result = await updateProfileService(decodedToken, fields);

    expect(mockUpdateUser).not.toHaveBeenCalled();
    expect(mockSyncUserToDatabaseService).toHaveBeenCalledWith(decodedToken, false);
    expect(mockUpdateUserMetadataByFirebaseId).toHaveBeenCalledWith("user-1", fields);
    expect(result).toEqual({ id: "user-1", bio: "Hello" });
  });

  it("makes sure the user has a row before updating it", async () => {
    await updateProfileService(decodedToken, { name: "New Name", bio: "Hello" });

    expect(mockUpdateUser).toHaveBeenCalledWith("user-1", { displayName: "New Name" });
    expect(mockUpdateUserMetadataByFirebaseId).toHaveBeenCalledWith("user-1", { bio: "Hello" });
    expect(mockSyncUserToDatabaseService.mock.invocationCallOrder[0]).toBeLessThan(
      mockUpdateUserMetadataByFirebaseId.mock.invocationCallOrder[0],
    );
  });
});

describe("updatePasswordService", () => {
  it("throws ValidationError when the token has no email", async () => {
    await expect(
      updatePasswordService({ uid: "user-1" } as DecodedIdToken, {
        currentPassword: "x",
        newPassword: "newpassword123",
      }),
    ).rejects.toThrow(ValidationError);
  });

  it("throws UnauthorizedError when the current password is wrong", async () => {
    (fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: "INVALID_PASSWORD" } }),
    });

    await expect(
      updatePasswordService(decodedToken, {
        currentPassword: "wrong",
        newPassword: "newpassword123",
      }),
    ).rejects.toThrow(UnauthorizedError);

    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("throws NotFoundError when the Firebase user can't be found after verification", async () => {
    (fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    mockGetUser.mockResolvedValue(null);

    await expect(
      updatePasswordService(decodedToken, {
        currentPassword: "correct",
        newPassword: "newpassword123",
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("updates the password when verification succeeds", async () => {
    (fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    mockGetUser.mockResolvedValue({ uid: "user-1" });

    await updatePasswordService(decodedToken, {
      currentPassword: "correct",
      newPassword: "newpassword123",
    });

    expect(mockUpdateUser).toHaveBeenCalledWith("user-1", { password: "newpassword123" });
  });
});
