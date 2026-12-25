import { DEMO_OWNER_EMAIL } from "../../groups/demoTrip";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rows = { findUserByEmail: vi.fn(), createResetLink: vi.fn() };
vi.mock("../repository", () => rows);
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
const { hashResetToken } = await import("../resetToken");

beforeEach(() => {
  vi.resetAllMocks();
  work = undefined;
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("BETTER_AUTH_URL", "");
  mockConfigured.mockReturnValue(true);
  mockLimit.mockResolvedValue({ allowed: true });
  rows.findUserByEmail.mockResolvedValue({ id: "u1", email: "maya@x.com", firebaseDisabled: false });
});

describe("forgotPasswordService", () => {
  it("emails a link to our reset page and stores only the token's hash", async () => {
    forgotPasswordService("Maya@X.com");
    await work;
    const [to, { text }] = mockSend.mock.calls[0];
    expect(to).toBe("maya@x.com");
    // After the #, where servers never see it.
    const token = /https:\/\/wanderly\.quest\/reset-password#([\w-]{43})/.exec(text)?.[1] ?? "";
    const [userId, stored, expiresAt] = rows.createResetLink.mock.calls[0];
    expect(userId).toBe("u1");
    expect(stored).toBe(hashResetToken(token));
    expect(expiresAt.getTime() - Date.now()).toBeGreaterThan(59 * 60_000);
  });

  it.each([
    null,
    { id: "u1", email: "nobody@x.com", firebaseDisabled: true },
    { id: "demo", email: DEMO_OWNER_EMAIL, firebaseDisabled: false },
  ])("quietly sends nothing for %o", async (user) => {
    rows.findUserByEmail.mockResolvedValue(user);
    forgotPasswordService("nobody@x.com");
    await expect(work).resolves.toBeUndefined();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("lets a real failure through to be logged", async () => {
    rows.findUserByEmail.mockRejectedValue(new Error("down"));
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

  it("answers 503 while email isn't set up", () => {
    mockConfigured.mockReturnValue(false);
    expect(() => forgotPasswordService("maya@x.com")).toThrow(expect.objectContaining({ status: 503 }));
  });
});
