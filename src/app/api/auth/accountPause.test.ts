import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { AppError } from "@/src/lib/errors";

const services = vi.hoisted(() => ({ register: vi.fn(), forgot: vi.fn(), password: vi.fn(), reset: vi.fn() }));
vi.mock("./register/services", () => ({ registerService: services.register }));
vi.mock("./forgot-password/services", () => ({ forgotPasswordService: services.forgot }));
vi.mock("./reset-password/services", () => ({ resetPasswordService: services.reset }));
vi.mock("../profile/services", () => ({ updatePasswordService: services.password }));
const mockPause = vi.hoisted(() => vi.fn());
vi.mock("../admin/config/accountPause", () => ({ assertAccountChangesOpen: mockPause }));
vi.mock("@/src/lib/turnstile", () => ({ assertHuman: vi.fn() }));
vi.mock("@/src/lib/rate-limit", () => ({ withRateLimit: (_name: string, handler: unknown) => handler }));
vi.mock("@/src/lib/auth/with-auth", () => ({
  withAuth: (handler: (req: NextRequest, auth: object) => unknown) => (req: NextRequest) => handler(req, {}),
}));

const routes = {
  register: (await import("./register/route")).POST,
  forgot: (await import("./forgot-password/route")).POST,
  reset: (await import("./reset-password/route")).POST,
  password: (await import("../profile/password/route")).PATCH,
};
const bodies = {
  register: { name: "Ana", email: "ana@x.com", password: "password1", turnstileToken: "token" },
  forgot: { email: "ana@x.com" },
  reset: { token: "t", password: "password2" },
  password: { currentPassword: "password1", newPassword: "password2" },
};
const cases = Object.keys(routes) as (keyof typeof routes)[];
const call = (name: keyof typeof routes, origin = "https://x.test") =>
  routes[name](
    new NextRequest("https://x.test/api", {
      method: "POST",
      headers: { host: "x.test", origin },
      body: JSON.stringify(bodies[name]),
    }),
  );

beforeEach(() => vi.resetAllMocks());

it.each(cases)("%s changes nothing while paused", async (name) => {
  mockPause.mockRejectedValue(new AppError("paused", 423));
  expect((await call(name)).status).toBe(423);
  expect(services[name]).not.toHaveBeenCalled();
});

it.each(cases)("%s works when not paused", async (name) => {
  expect((await call(name)).ok).toBe(true);
  expect(services[name]).toHaveBeenCalledOnce();
});

// The password route gets this from withAuth, which is replaced here.
it.each(["register", "forgot", "reset"] as const)("%s refuses requests other sites start", async (name) => {
  expect((await call(name, "https://evil.test")).status).toBe(403);
  expect(services[name]).not.toHaveBeenCalled();
});
