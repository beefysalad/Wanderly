import { describe, expect, it } from "vitest";
import { activeGroupId, activeNavKey, navDirection, showsTabBar } from "./nav";

describe("activeNavKey", () => {
  it("maps the top-level pages to themselves", () => {
    expect(activeNavKey("/dashboard")).toBe("home");
    expect(activeNavKey("/trips")).toBe("trips");
    expect(activeNavKey("/groups")).toBe("groups");
    expect(activeNavKey("/profile")).toBe("profile");
  });

  it("leaves the notifications page out of the nav (it opens from the bell)", () => {
    expect(activeNavKey("/notifications")).toBeNull();
  });

  it("puts everything about groups under Groups, and admin under Profile", () => {
    expect(activeNavKey("/group/create")).toBe("groups");
    expect(activeNavKey("/group/join")).toBe("groups");
    expect(activeNavKey("/group/g1")).toBe("groups");
    expect(activeNavKey("/group/g1/trip/t1")).toBe("groups");
    expect(activeNavKey("/group/g1/expenses/add")).toBe("groups");
    expect(activeNavKey("/admin/users")).toBe("profile");
  });
});

describe("showsTabBar", () => {
  it("shows on the top-level pages only", () => {
    expect(["/dashboard", "/trips", "/groups", "/profile", "/notifications"].every(showsTabBar)).toBe(true);
    expect(["/group/g1", "/group/create", "/admin", "/group/g1/trip/t1"].some(showsTabBar)).toBe(false);
  });
});

describe("navDirection", () => {
  it("follows the order of the tab bar", () => {
    expect(navDirection("home", "groups")).toBe("nav-forward");
    expect(navDirection("profile", "trips")).toBe("nav-back");
    expect(navDirection(null, "trips")).toBe("nav-forward");
  });
});

describe("activeGroupId", () => {
  it("returns the group id from a group path, but not for create or join", () => {
    expect(activeGroupId("/group/g1")).toBe("g1");
    expect(activeGroupId("/group/g1/trip/t1")).toBe("g1");
    expect(activeGroupId("/group/create")).toBeNull();
    expect(activeGroupId("/group/join")).toBeNull();
    expect(activeGroupId("/dashboard")).toBeNull();
  });
});
