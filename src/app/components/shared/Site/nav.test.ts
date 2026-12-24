import { describe, expect, it } from "vitest";
import { sweepsTo } from "./nav";

describe("sweepsTo", () => {
  it("plays between public pages, with or without a query or anchor", () => {
    expect(sweepsTo("/", "/about")).toBe(true);
    expect(sweepsTo("/features", "/#code")).toBe(true);
    expect(sweepsTo("/privacy", "/terms")).toBe(true);
    expect(sweepsTo("/", "/register?redirect=%2Finvite%2Fabc")).toBe(true);
  });

  it("stays out of the way within a page and when leaving the site", () => {
    expect(sweepsTo("/", "/")).toBe(false);
    expect(sweepsTo("/", "#code")).toBe(false);
    expect(sweepsTo("/", "/#code")).toBe(false);
    expect(sweepsTo("/", "/guest/join")).toBe(false);
    expect(sweepsTo("/", "/dashboard")).toBe(false);
  });
});
