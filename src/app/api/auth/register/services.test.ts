import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCreateUser = vi.fn();
const mockDeleteUser = vi.fn();
vi.mock("@/src/lib/firebase-admin", () => ({
  userAuth: {
    createUser: (...a: unknown[]) => mockCreateUser(...a),
    deleteUser: (...a: unknown[]) => mockDeleteUser(...a),
  },
}));

const mockFindByEmail = vi.fn();
const mockCreateRow = vi.fn();
vi.mock("../../sync/repository", () => ({
  findUserByEmail: (...a: unknown[]) => mockFindByEmail(...a),
  createUserFromFirebase: (...a: unknown[]) => mockCreateRow(...a),
}));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const mockWelcome = vi.fn();
vi.mock("@/src/lib/email/welcome", () => ({ sendWelcomeEmail: (...a: unknown[]) => mockWelcome(...a) }));

const { registerService } = await import("./services");

const input = { name: "Maya", email: "Maya@X.com", password: "password1" };

beforeEach(() => {
  vi.resetAllMocks();
  mockFindByEmail.mockResolvedValue(null);
  mockCreateUser.mockResolvedValue({ uid: "f1", email: "maya@x.com" });
  mockCreateRow.mockResolvedValue({ id: "u1", email: "maya@x.com", name: "Maya" });
  mockDeleteUser.mockResolvedValue(undefined);
});

describe("registerService", () => {
  it("creates the Firebase account and its row", async () => {
    await expect(registerService(input)).resolves.toMatchObject({ id: "u1" });
    expect(mockWelcome).toHaveBeenCalledWith(expect.objectContaining({ email: "maya@x.com", name: "Maya" }));

    expect(mockCreateUser).toHaveBeenCalledWith({ email: "Maya@X.com", password: "password1", displayName: "Maya" });
    expect(mockCreateRow).toHaveBeenCalledWith("f1", {
      email: "maya@x.com",
      name: "Maya",
      imageUrl: "",
      disabled: false,
    });
  });

  it("refuses an email that already has a row, whatever its casing", async () => {
    mockFindByEmail.mockResolvedValue({ id: "u0" });

    await expect(registerService(input)).rejects.toMatchObject({ status: 409 });
    expect(mockFindByEmail).toHaveBeenCalledWith("maya@x.com");
    expect(mockCreateUser).not.toHaveBeenCalled();
  });

  it("refuses the reserved sample-data emails", async () => {
    await expect(registerService({ ...input, email: "Steve.Dummy@example.com" })).rejects.toMatchObject({ status: 403 });
    expect(mockCreateUser).not.toHaveBeenCalled();
  });

  it.each([
    ["auth/email-already-exists", 409],
    ["auth/invalid-email", 400],
    ["auth/invalid-password", 400],
  ])("maps Firebase's %s to %i", async (code, status) => {
    mockCreateUser.mockRejectedValue(Object.assign(new Error("firebase"), { code }));

    await expect(registerService(input)).rejects.toMatchObject({ status });
    expect(mockCreateRow).not.toHaveBeenCalled();
  });

  it("removes the Firebase account when the row can't be created", async () => {
    mockCreateRow.mockRejectedValue(new Error("db down"));

    await expect(registerService(input)).rejects.toThrow("db down");
    expect(mockDeleteUser).toHaveBeenCalledWith("f1");
    expect(mockWelcome).not.toHaveBeenCalled();
  });
});
