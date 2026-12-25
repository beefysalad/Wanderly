import { describe, expect, it } from "vitest";
import type { SessionUser } from "@/src/hooks/useSession";
import { guardOutcome, routeAccess } from "./routeAccess";

const user = { id: "u1" } as SessionUser;
const next = "/invite/ABC123";

describe("routeAccess", () => {
  it.each(["/", "/about", "/faq", "/reviews", "/how-to", "/features", "/how-it-works", "/privacy", "/terms"])(
    "treats the marketing page %s as public",
    (path) => {
      expect(routeAccess(path)).toBe("public");
    },
  );

  it.each(["/guest", "/guest/abc123", "/invite/ABC123", "/admin", "/admin/users"])(
    "treats %s as public because the page checks access itself",
    (path) => {
      expect(routeAccess(path)).toBe("public");
    },
  );

  it.each(["/login", "/register", "/forgot-password"])("treats %s as guest-only", (path) => {
    expect(routeAccess(path)).toBe("guestOnly");
  });

  it.each(["/dashboard", "/groups", "/group/g1", "/trips", "/profile", "/notifications", "/faq/extra"])(
    "requires sign-in for %s",
    (path) => {
      expect(routeAccess(path)).toBe("protected");
    },
  );
});

describe("the reset link from an email", () => {
  it("opens whether or not this browser is signed in", () => {
    expect(routeAccess("/reset-password")).toBe("public");
  });
});

describe("guardOutcome", () => {
  it("holds a protected page until we know who is signed in", () => {
    expect(guardOutcome("protected", { user: null, loading: true, next })).toEqual({ render: false, redirectTo: null });
  });

  it("holds a guest-only page until we know who is signed in", () => {
    expect(guardOutcome("guestOnly", { user: null, loading: true, next })).toEqual({ render: false, redirectTo: null });
  });

  it("sends a signed-out visitor away from a protected page", () => {
    expect(guardOutcome("protected", { user: null, loading: false, next })).toEqual({ render: false, redirectTo: "/" });
  });

  it("renders a protected page for a signed-in user", () => {
    expect(guardOutcome("protected", { user, loading: false, next })).toEqual({ render: true, redirectTo: null });
  });

  it("sends a signed-in user from login/register to where they were going", () => {
    expect(guardOutcome("guestOnly", { user, loading: false, next })).toEqual({ render: false, redirectTo: next });
  });

  it("renders login/register for a signed-out visitor", () => {
    expect(guardOutcome("guestOnly", { user: null, loading: false, next })).toEqual({ render: true, redirectTo: null });
  });
});
