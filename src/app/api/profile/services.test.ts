import { beforeEach, describe, expect, it, vi } from "vitest";
import { asCaller } from "@/src/lib/auth/testCaller";
import { ConflictError, UnauthorizedError, ValidationError } from "@/src/lib/errors";

const rows = { findProfile: vi.fn(), findUserImage: vi.fn(), updateProfile: vi.fn() };
vi.mock("./repository", () => rows);
const passwords = { changePassword: vi.fn(), findPasswordHash: vi.fn() };
vi.mock("../auth/repository", () => passwords);
const mockDeleteUnused = vi.fn();
vi.mock("../upload/image/unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

const { hashPassword, isRightPassword } = await import("@/src/lib/auth/passwords");
const { getProfileService, updatePasswordService, updateProfileService } = await import("./services");

const caller = asCaller();

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("ADMIN_EMAILS", "");
  vi.stubEnv("ADMIN_UIDS", "");
  rows.findProfile.mockResolvedValue({ id: "u1" });
  rows.updateProfile.mockResolvedValue({ id: "u1" });
});

describe("getProfileService", () => {
  it("returns the caller's own row", async () => {
    expect(await getProfileService(caller)).toEqual({ id: "u1", isAdmin: false });
    expect(rows.findProfile).toHaveBeenCalledWith("u1");
  });

  it("marks an account on the admin allowlist, but only with a verified email", async () => {
    vi.stubEnv("ADMIN_EMAILS", "ana@x.com");
    expect((await getProfileService(asCaller({ emailVerified: false }))).isAdmin).toBe(false);
    expect((await getProfileService(caller)).isAdmin).toBe(true);
  });
});

describe("updateProfileService", () => {
  it("saves only what was sent", async () => {
    await updateProfileService(caller, { name: "New", bio: null });
    expect(rows.updateProfile).toHaveBeenCalledWith("u1", { name: "New", bio: null, imageUrl: undefined });
    expect(mockDeleteUnused).not.toHaveBeenCalled();
  });

  it("deletes the old photo once the new one is saved", async () => {
    rows.findUserImage.mockResolvedValue("https://img.test/old");
    rows.updateProfile.mockImplementation(async () => {
      expect(mockDeleteUnused).not.toHaveBeenCalled();
      return { id: "u1" };
    });
    await updateProfileService(caller, { photoURL: "" });
    expect(rows.updateProfile).toHaveBeenCalledWith("u1", { imageUrl: "" });
    expect(mockDeleteUnused).toHaveBeenCalledExactlyOnceWith(["https://img.test/old"]);
  });

  it("keeps the old photo when saving fails", async () => {
    rows.findUserImage.mockResolvedValue("https://img.test/old");
    rows.updateProfile.mockRejectedValue(new Error("db down"));
    await expect(updateProfileService(caller, { photoURL: "" })).rejects.toThrow("db down");
    expect(mockDeleteUnused).not.toHaveBeenCalled();
  });
});

describe("updatePasswordService", () => {
  const change = { currentPassword: "right-password", newPassword: "new-password" };

  it("refuses a wrong current password", async () => {
    passwords.findPasswordHash.mockResolvedValue(await hashPassword("another-password"));
    await expect(updatePasswordService(caller, "s1", change)).rejects.toThrow(UnauthorizedError);
    expect(passwords.changePassword).not.toHaveBeenCalled();
  });

  it("explains why someone who only uses Google can't change a password", async () => {
    passwords.findPasswordHash.mockResolvedValue(null);
    await expect(updatePasswordService(caller, "s1", change)).rejects.toThrow(ValidationError);
  });

  it("doesn't undo a reset that finished in between", async () => {
    passwords.findPasswordHash.mockResolvedValue(await hashPassword("right-password"));
    passwords.changePassword.mockResolvedValue(false);
    await expect(updatePasswordService(caller, "s1", change)).rejects.toThrow(ConflictError);
  });

  it("saves the new one hashed, keeping only this session", async () => {
    const checkedHash = await hashPassword("right-password");
    passwords.findPasswordHash.mockResolvedValue(checkedHash);
    passwords.changePassword.mockResolvedValue(true);
    await updatePasswordService(caller, "s1", change);

    const [saved] = passwords.changePassword.mock.calls[0];
    expect(saved).toMatchObject({ userId: "u1", keepSessionId: "s1", checkedHash });
    expect(await isRightPassword({ hash: saved.passwordHash, password: "new-password" })).toBe(true);
  });
});
