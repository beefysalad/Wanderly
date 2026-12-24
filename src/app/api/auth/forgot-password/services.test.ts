import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetUser = vi.fn();
const mockLink = vi.fn();
vi.mock("@/src/lib/firebase-admin", () => ({
  userAuth: {
    getUserByEmail: (...a: unknown[]) => mockGetUser(...a),
    generatePasswordResetLink: (...a: unknown[]) => mockLink(...a),
  },
}));
const mockLimit = vi.fn();
vi.mock("@/src/lib/rate-limit", () => ({ limit: (...a: unknown[]) => mockLimit(...a) }));
const mockSend = vi.fn();
const mockConfigured = vi.fn();
let work: Promise<void> | undefined;
vi.mock("@/src/lib/email/send", () => ({
  isEmailConfigured: () => mockConfigured(),
  sendEmail: (...a: unknown[]) => mockSend(...a),
  emailLater: (_name: string, fn: () => Promise<void>) => void (work = fn()),
}));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const { forgotPasswordService } = await import("./services");

beforeEach(() => {
  vi.resetAllMocks();
  work = undefined;
  mockConfigured.mockReturnValue(true);
  mockLimit.mockResolvedValue({ allowed: true });
  mockGetUser.mockResolvedValue({ uid: "f1" });
  mockLink.mockResolvedValue("https://reset.example/abc");
});

describe("forgotPasswordService", () => {
  it("emails a reset link", async () => {
    forgotPasswordService("maya@x.com");
    await work;
    expect(mockSend).toHaveBeenCalledWith("maya@x.com", expect.objectContaining({ text: expect.stringContaining("https://reset.example/abc") }));
  });

  // Asking for the link instead answers a vague "auth/internal-error" when there is no account.
  it("quietly sends nothing when there is no account", async () => {
    mockGetUser.mockRejectedValue(Object.assign(new Error("no user"), { code: "auth/user-not-found" }));
    forgotPasswordService("nobody@x.com");
    await expect(work).resolves.toBeUndefined();
    expect(mockLink).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("lets a real failure through to be logged", async () => {
    mockGetUser.mockRejectedValue(Object.assign(new Error("down"), { code: "auth/internal-error" }));
    forgotPasswordService("maya@x.com");
    await expect(work).rejects.toThrow("down");
  });

  it("stops filling one inbox, counting by a hash and not the address", async () => {
    mockLimit.mockResolvedValue({ allowed: false });
    forgotPasswordService("maya@x.com");
    await work;
    expect(mockSend).not.toHaveBeenCalled();
    expect(mockLimit.mock.calls[0][1]).not.toContain("maya");
  });

  it("answers 503 while email isn't set up, so the page can use Firebase's own", () => {
    mockConfigured.mockReturnValue(false);
    expect(() => forgotPasswordService("maya@x.com")).toThrow(expect.objectContaining({ status: 503 }));
  });
});
