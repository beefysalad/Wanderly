import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

const mockHandler = vi.fn();
vi.mock("@/src/lib/auth/server", () => ({ getAuth: () => ({ handler: (...a: unknown[]) => mockHandler(...a) }) }));
const mockLimit = vi.fn();
vi.mock("@/src/lib/rate-limit", () => ({
  limit: (...a: unknown[]) => mockLimit(...a),
  withRateLimit: (_name: string, handler: unknown) => handler,
}));

const { GET, POST } = await import("./route");

const call = (method: "GET" | "POST", path: string, origin = "https://wanderly.test", type = "application/json") =>
  (method === "GET" ? GET : POST)(
    new NextRequest(`https://wanderly.test/api/auth/${path}`, {
      method,
      headers: { host: "wanderly.test", origin, "content-type": type },
      body: method === "POST" ? JSON.stringify({ email: "ana@x.com", password: "p" }) : undefined,
    }),
    { params: Promise.resolve({ all: path.split("/") }) },
  );

beforeEach(() => {
  vi.resetAllMocks();
  mockHandler.mockImplementation(async () => new Response("{}"));
  mockLimit.mockResolvedValue({ allowed: true });
});

it.each(["sign-in/email", "sign-in/social", "sign-out", "firebase-session"])("POST %s is open", async (path) => {
  expect((await call("POST", path)).status).toBe(200);
});

it.each([
  "sign-up/email", "request-password-reset", "reset-password", "change-password", "change-email", "update-user",
  "delete-user", "link-social", "unlink-account", "get-access-token", "refresh-token", "revoke-sessions", "constructor",
])("POST %s is closed", async (path) => {
  expect((await call("POST", path)).status).toBe(404);
  expect(mockHandler).not.toHaveBeenCalled();
});

it("only answers GET for Google's way back", async () => {
  expect((await call("GET", "callback/google")).status).toBe(200);
  for (const path of ["get-session", "list-sessions", "sign-out", "callback/github"]) {
    expect((await call("GET", path)).status).toBe(404);
  }
});

it("refuses other sites, so nobody can be signed in or out from one", async () => {
  expect((await call("POST", "sign-in/email", "https://evil.test")).status).toBe(403);
  expect(mockHandler).not.toHaveBeenCalled();
});

it("slows down guessing one account, counting by a hash and not the address", async () => {
  mockLimit.mockResolvedValue({ allowed: false });
  expect((await call("POST", "sign-in/email")).status).toBe(429);
  expect(mockLimit.mock.calls[0][1]).not.toContain("ana");
});

it("refuses forms, which would get around the limit per account", async () => {
  const response = await call("POST", "sign-in/email", undefined, "application/x-www-form-urlencoded");
  expect(response.status).toBe(415);
  expect(mockHandler).not.toHaveBeenCalled();
});
