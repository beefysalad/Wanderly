import { describe, expect, it } from "vitest";
import { parseTabParam, tabDirection } from "./tripTabs";

describe("parseTabParam", () => {
  it("accepts the tabs on offer and nothing else", () => {
    expect(parseTabParam("expenses")).toBe("expenses");
    expect(parseTabParam("nope")).toBeNull();
    expect(parseTabParam(null)).toBeNull();
  });

  it("ignores an old link to the budget, so the default tab opens", () => {
    expect(parseTabParam("budget")).toBeNull();
  });
});

describe("tabDirection", () => {
  it("follows the order of the tabs", () => {
    expect(tabDirection("daily", "expenses")).toBe("goR");
    expect(tabDirection("expenses", "calendar")).toBe("goL");
  });
});
