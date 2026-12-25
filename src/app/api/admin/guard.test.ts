import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Caller } from "@/src/lib/auth/caller";
import { asCaller } from "@/src/lib/auth/testCaller";
import { UnauthorizedError } from "@/src/lib/errors";

const mockSession = vi.fn();
vi.mock("@/src/lib/auth/session", () => ({ readSession: () => mockSession() }));
const signIn = (user: Partial<Caller>) => mockSession.mockResolvedValue({ user: asCaller(user) });

const mockWarn = vi.fn();
vi.mock("@/src/lib/logger", () => ({
  logger: { warn: (...a: unknown[]) => mockWarn(...a), info: vi.fn(), error: vi.fn() },
}));

const { assertAdmin } = await import("./guard");

const req = (headers: Record<string, string> = {}) =>
  new NextRequest("http://localhost/api/admin/x", { headers });

beforeEach(() => {
  vi.resetAllMocks();
  process.env.ADMIN_EMAILS = "boss@x.com";
  delete process.env.ADMIN_UIDS;
});

describe("assertAdmin", () => {
  it("accepts an allow-listed verified admin and returns their lower-cased email", async () => {
    signIn({ email: "Boss@x.com", emailVerified: true });

    await expect(assertAdmin(req())).resolves.toEqual({
      adminEmail: "boss@x.com",
    });
  });

  it("rejects a signed-in user who is not on the allowlist", async () => {
    signIn({ email: "user@x.com", emailVerified: true });

    await expect(assertAdmin(req())).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("rejects an unverified allow-listed email", async () => {
    signIn({ email: "boss@x.com", emailVerified: false });

    await expect(assertAdmin(req())).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("rejects a signed-out request, and the old password header no longer works", async () => {
    mockSession.mockResolvedValue(null);
    await expect(assertAdmin(req())).rejects.toThrow(UnauthorizedError);
    await expect(assertAdmin(req({ "x-admin-password": "anything" }))).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("logs why a signed-in user was refused (unverified email vs. not on the list)", async () => {
    signIn({ email: "boss@x.com", emailVerified: false });
    await assertAdmin(req()).catch(() => undefined);
    signIn({ email: "user@x.com", emailVerified: true });
    await assertAdmin(req()).catch(() => undefined);

    const reasons = mockWarn.mock.calls.map((c) => c[1].reason);
    expect(reasons).toEqual(["email-not-verified", "email-not-on-ADMIN_EMAILS"]);
  });

  it("accepts an allow-listed uid even when the email is unverified", async () => {
    process.env.ADMIN_UIDS = "uid-boss";
    signIn({
      id: "uid-boss",
      email: "Boss@x.com",
      emailVerified: false,
    });

    await expect(assertAdmin(req())).resolves.toEqual({
      adminEmail: "boss@x.com",
    });
  });

  it("does not accept a different uid with an unverified email", async () => {
    process.env.ADMIN_UIDS = "uid-boss";
    signIn({ id: "other", email: "boss@x.com", emailVerified: false });

    await expect(assertAdmin(req())).rejects.toThrow(
      UnauthorizedError,
    );
  });
});
