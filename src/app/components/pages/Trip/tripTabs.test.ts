import { describe, expect, it } from "vitest";
import { GUEST_TABS, parseTabParam, tabDirection } from "./tripTabs";

describe("parseTabParam", () => {
  it("accepts the tabs on offer and nothing else", () => {
    expect(parseTabParam("budget")).toBe("budget");
    expect(parseTabParam("nope")).toBeNull();
    expect(parseTabParam(null)).toBeNull();
  });

  it("doesn't open the budget for a guest", () => {
    expect(parseTabParam("budget", GUEST_TABS)).toBeNull();
    expect(parseTabParam("expenses", GUEST_TABS)).toBe("expenses");
  });
});

describe("tabDirection", () => {
  it("follows the order of the tabs", () => {
    expect(tabDirection("daily", "expenses")).toBe("goR");
    expect(tabDirection("budget", "calendar")).toBe("goL");
  });
});
