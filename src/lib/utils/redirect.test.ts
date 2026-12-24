import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it("accepts a same-origin path", () => {
    expect(safeRedirectPath("/group/123/trip/456")).toBe("/group/123/trip/456");
  });

  it("falls back for a missing value", () => {
    expect(safeRedirectPath(null)).toBe("/dashboard");
    expect(safeRedirectPath(undefined)).toBe("/dashboard");
    expect(safeRedirectPath("")).toBe("/dashboard");
  });

  it("falls back for a protocol-relative host (//evil.com)", () => {
    expect(safeRedirectPath("//evil.com")).toBe("/dashboard");
  });

  it("falls back for an absolute URL to another origin", () => {
    expect(safeRedirectPath("https://evil.com")).toBe("/dashboard");
  });

  it("falls back for a path with no leading slash", () => {
    expect(safeRedirectPath("evil.com")).toBe("/dashboard");
  });

  it("uses a custom fallback when given one", () => {
    expect(safeRedirectPath("https://evil.com", "/login")).toBe("/login");
  });
});
