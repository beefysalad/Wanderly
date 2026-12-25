import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rows = { findUserByEmail: vi.fn(), createUserWithPassword: vi.fn() };
vi.mock("../repository", () => rows);
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
const mockWelcome = vi.fn();
vi.mock("@/src/lib/email/welcome", () => ({ sendWelcomeEmail: (...a: unknown[]) => mockWelcome(...a) }));

const { isRightPassword } = await import("@/src/lib/auth/passwords");
const { registerService } = await import("./services");

const input = { name: "Maya", email: "Maya@X.com", password: "password1" };

beforeEach(() => {
  vi.resetAllMocks();
  rows.findUserByEmail.mockResolvedValue(null);
  rows.createUserWithPassword.mockResolvedValue({ id: "u1", email: "maya@x.com", name: "Maya" });
});

describe("registerService", () => {
  it("creates the account with a lower-case email and a hashed password, then welcomes them", async () => {
    await expect(registerService(input)).resolves.toMatchObject({ id: "u1" });

    const [saved] = rows.createUserWithPassword.mock.calls[0];
    expect(saved).toMatchObject({ name: "Maya", email: "maya@x.com" });
    expect(await isRightPassword({ hash: saved.passwordHash, password: "password1" })).toBe(true);
    expect(mockWelcome).toHaveBeenCalledWith(expect.objectContaining({ email: "maya@x.com" }));
  });

  it("refuses an email that is taken, whatever its casing", async () => {
    rows.findUserByEmail.mockResolvedValue({ id: "u0" });
    await expect(registerService(input)).rejects.toMatchObject({ status: 409 });
    expect(rows.findUserByEmail).toHaveBeenCalledWith("maya@x.com");
    expect(rows.createUserWithPassword).not.toHaveBeenCalled();
  });

  it("says the same when someone else took it a moment earlier", async () => {
    rows.createUserWithPassword.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("taken", { code: "P2002", clientVersion: "7" }),
    );
    await expect(registerService(input)).rejects.toMatchObject({ status: 409, message: "Email is already in use." });
    expect(mockWelcome).not.toHaveBeenCalled();
  });

  it("refuses the reserved sample-data emails", async () => {
    await expect(registerService({ ...input, email: "Steve.Dummy@example.com" })).rejects.toMatchObject({ status: 403 });
    expect(rows.createUserWithPassword).not.toHaveBeenCalled();
  });
});
