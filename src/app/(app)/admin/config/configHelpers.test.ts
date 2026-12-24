import { describe, expect, it } from "vitest";
import { parseMaintenanceConfig, type ConfigItem } from "./configHelpers";

const config = (value: unknown, key = "maintenance-mode"): ConfigItem => ({ key, value, updatedAt: new Date().toISOString() });

describe("parseMaintenanceConfig", () => {
  it("is off with the default estimate when there's no maintenance-mode config yet", () => {
    expect(parseMaintenanceConfig([])).toEqual({ enabled: false, estimateDefault: "30-60 Minutes" });
  });

  it("reads the legacy boolean shape (value: true/false) with the default estimate", () => {
    expect(parseMaintenanceConfig([config(true)])).toEqual({ enabled: true, estimateDefault: "30-60 Minutes" });
    expect(parseMaintenanceConfig([config(false)])).toEqual({ enabled: false, estimateDefault: "30-60 Minutes" });
  });

  it("reads the object shape's enabled flag and estimate", () => {
    expect(parseMaintenanceConfig([config({ enabled: true, estimate: "10-20 Minutes" })])).toEqual({
      enabled: true,
      estimateDefault: "10-20 Minutes",
    });
  });

  it("treats a missing estimate on the object shape as blank, not the default text", () => {
    expect(parseMaintenanceConfig([config({ enabled: true })])).toEqual({ enabled: true, estimateDefault: "" });
  });

  it("ignores other configs and only looks at the maintenance-mode key", () => {
    const configs = [config("whatever", "other-key"), config({ enabled: true, estimate: "5 Minutes" })];
    expect(parseMaintenanceConfig(configs)).toEqual({ enabled: true, estimateDefault: "5 Minutes" });
  });
});
