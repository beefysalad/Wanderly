import { beforeEach, describe, expect, it, vi } from "vitest";

const mockLink = vi.fn();
vi.mock("@/src/lib/firebase-admin", () => ({
  userAuth: { generatePasswordResetLink: (...a: unknown[]) => mockLink(...a) },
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
  mockLink.mockResolvedValue("https://reset.example/abc");
});

describe("forgotPasswordService", () => {
  it("emails a reset link", async () => {
    forgotPasswordService("maya@x.com");
    await work;
    expect(mockSend).toHaveBeenCalledWith("maya@x.com", expect.objectContaining({ text: expect.stringContaining("https://reset.example/abc") }));
  });

  it.each(["auth/user-not-found", "auth/email-not-found"])("quietly sends nothing for %s", async (code) => {
    mockLink.mockRejectedValue(Object.assign(new Error("no user"), { code }));
    forgotPasswordService("nobody@x.com");
    await expect(work).resolves.toBeUndefined();
    expect(mockSend).not.toHaveBeenCalled();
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
