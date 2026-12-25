import { describe, expect, it } from "vitest";
import { parseTabParam, resolveTab, tabDirection, tripTabs } from "./tripTabs";

const ids = (tabs: ReturnType<typeof tripTabs>) => tabs.map(({ id }) => id);

describe("tripTabs", () => {
  it("names the first tab after the stage", () => {
    const first = (stage: Parameters<typeof tripTabs>[0]["stage"]) => tripTabs({ stage, dated: true })[0];
    expect(first("deciding")).toEqual({ id: "overview", label: "Overview" });
    expect(first("locked").label).toBe("Overview");
    expect(first("live").label).toBe("Today");
    expect(first("wrapped").label).toBe("Recap");
    expect(first("cancelled").label).toBe("Overview");
  });

  it("offers the days only when there are any, and once when the overview already shows them", () => {
    expect(ids(tripTabs({ stage: "deciding", dated: true }))).toEqual(["overview", "daily", "schedule", "calendar", "expenses"]);
    expect(ids(tripTabs({ stage: "locked", dated: true }))).toEqual(["overview", "schedule", "calendar", "expenses"]);
    expect(ids(tripTabs({ stage: "deciding", dated: false }))).toEqual(["overview", "expenses"]);
  });
});

describe("resolveTab", () => {
  const locked = tripTabs({ stage: "locked", dated: true });

  it("opens the tab a link asks for, or the overview when that isn't on offer", () => {
    expect(resolveTab("expenses", locked)).toBe("expenses");
    expect(resolveTab("daily", locked)).toBe("overview");
    expect(resolveTab(null, locked)).toBe("overview");
  });
});

describe("parseTabParam", () => {
  it("accepts the tabs there are and nothing else, such as an old link to the budget", () => {
    expect(parseTabParam("expenses")).toBe("expenses");
    expect(parseTabParam("budget")).toBeNull();
    expect(parseTabParam(null)).toBeNull();
  });
});

describe("tabDirection", () => {
  it("follows the order of the tabs", () => {
    expect(tabDirection("overview", "expenses")).toBe("goR");
    expect(tabDirection("expenses", "calendar")).toBe("goL");
  });
});
