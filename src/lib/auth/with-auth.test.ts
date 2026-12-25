import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SIGNED_IN_AS } from "@/src/shared/signedInAs";
import { AppError } from "../errors";

const mockGetSession = vi.fn();
vi.mock("./server", () => ({ getAuth: () => ({ api: { getSession: (...a: unknown[]) => mockGetSession(...a) } }) }));
const mockVerifyGuestToken = vi.fn();
vi.mock("./guest-token", () => ({ verifyGuestToken: (...a: unknown[]) => mockVerifyGuestToken(...a) }));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const { withAuth, withOptionalAuth } = await import("./with-auth");

const SITE = "https://wanderly.test";
const request = (headers: Record<string, string> = {}, method = "GET") =>
  new NextRequest(`${SITE}/api/x`, { method, headers: { host: "wanderly.test", ...headers } });
const cookie = "__Secure-better-auth.session_token=abc";

const user = { id: "u1", name: "Ana", email: "ana@x.com", emailVerified: true, image: null };
const signedIn = (overrides = {}, headers = new Headers()) =>
  mockGetSession.mockResolvedValue({
    response: { user: { ...user, firebaseDisabled: false, ...overrides }, session: { id: "s1" } },
    headers,
  });
const ok = () => vi.fn().mockImplementation(async () => NextResponse.json(null));

beforeEach(() => vi.resetAllMocks());

describe("withAuth", () => {
  it("answers 401 without a session cookie, before touching the database", async () => {
    const handler = ok();
    expect((await withAuth(handler)(request())).status).toBe(401);
    expect(mockGetSession).not.toHaveBeenCalled();
    expect(handler).not.toHaveBeenCalled();
  });

  it("answers 401 for an ended session and for a disabled account", async () => {
    const handler = ok();
    mockGetSession.mockResolvedValue({ response: null, headers: new Headers() });
    expect((await withAuth(handler)(request({ cookie }))).status).toBe(401);
    signedIn({ firebaseDisabled: true });
    expect((await withAuth(handler)(request({ cookie }))).status).toBe(401);
    expect(handler).not.toHaveBeenCalled();
  });

  it("hands over the user, the session and the route's params", async () => {
    signedIn();
    const handler = ok();
    const route = { params: Promise.resolve({ groupId: "g1" }) };
    await withAuth(handler)(request({ cookie }), route);
    expect(handler).toHaveBeenCalledWith(expect.anything(), { uid: "u1", user, sessionId: "s1" }, route);
  });

  it("passes on the cookie when the session was extended", async () => {
    signedIn({}, new Headers({ "set-cookie": "better-auth.session_token=abc; Max-Age=1" }));
    const response = await withAuth(ok())(request({ cookie }));
    expect(response.headers.get("set-cookie")).toContain("Max-Age=1");
  });

  it.each([
    ["another site", { origin: "https://evil.test" }],
    ["a page that hides where it is", { origin: "null" }],
    ["nobody says where", {}],
  ])("refuses a change sent by %s", async (_name, headers: Record<string, string>) => {
    signedIn();
    const handler = ok();
    for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
      expect((await withAuth(handler)(request({ cookie, ...headers }, method))).status).toBe(403);
    }
    expect(handler).not.toHaveBeenCalled();
  });

  it("accepts a change sent by our own pages", async () => {
    signedIn();
    expect((await withAuth(ok())(request({ cookie, origin: SITE }, "POST"))).status).toBe(200);
  });

  it("refuses a page that is showing someone else, so their changes don't mix", async () => {
    signedIn();
    const handler = ok();
    expect((await withAuth(handler)(request({ cookie, [SIGNED_IN_AS]: "u2" }))).status).toBe(409);
    expect(handler).not.toHaveBeenCalled();
    expect((await withAuth(handler)(request({ cookie, [SIGNED_IN_AS]: "u1" }))).status).toBe(200);
  });

  it("refuses a tab from before the move off Firebase, whoever the cookie is for", async () => {
    signedIn();
    expect((await withAuth(ok())(request({ cookie, authorization: "Bearer old" }))).status).toBe(401);
  });

  it("answers 500, not 401, when the session can't be read, so nobody looks signed out", async () => {
    mockGetSession.mockRejectedValue(new Error("db down"));
    expect((await withAuth(ok())(request({ cookie }))).status).toBe(500);
  });

  it("maps what the handler throws", async () => {
    signedIn();
    const teapot = await withAuth(vi.fn().mockRejectedValue(new AppError("teapot", 418)))(request({ cookie }));
    expect(teapot.status).toBe(418);
    const crash = await withAuth(vi.fn().mockRejectedValue(new Error("db exploded")))(request({ cookie }));
    expect(await crash.json()).toEqual({ error: "Internal server error" });
  });
});

describe("withOptionalAuth", () => {
  it("gives a guest the group in their token", async () => {
    mockVerifyGuestToken.mockReturnValue({ groupId: "g1", expiresAt: 1_800_000_000 });
    const handler = ok();
    await withOptionalAuth(handler)(request({ "x-guest-token": "tok" }));
    expect(handler.mock.calls[0][1]).toEqual({
      uid: "guest",
      isGuest: true,
      guestGroupId: "g1",
      guestExpiresAt: 1_800_000_000,
    });
  });

  it("answers 401 for a bad guest token, a raw group code, or nothing", async () => {
    mockVerifyGuestToken.mockReturnValue(null);
    const handler = ok();
    for (const headers of [{ "x-guest-token": "bad" }, { "x-guest-code": "ABC123" }, {}] as Record<string, string>[]) {
      expect((await withOptionalAuth(handler)(request(headers))).status).toBe(401);
    }
    expect(handler).not.toHaveBeenCalled();
  });

  it("prefers the account over a guest token", async () => {
    signedIn();
    const handler = ok();
    await withOptionalAuth(handler)(request({ cookie, "x-guest-token": "tok" }));
    expect(handler.mock.calls[0][1]).toMatchObject({ isGuest: false, uid: "u1" });
  });
});
