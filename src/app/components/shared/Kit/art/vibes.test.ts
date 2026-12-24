import { describe, expect, it } from "vitest";
import { VIBES } from "@/src/lib/utils/groupColors";
import { VIBE_ART, vibeArt } from "./vibes";

describe("vibeArt", () => {
  it("has a landscape for every vibe a group can pick", () => {
    expect(Object.keys(VIBE_ART).sort()).toEqual(Object.keys(VIBES).sort());
  });

  it("falls back to the default vibe for a missing or unknown scheme", () => {
    expect(vibeArt(undefined)).toBe(VIBE_ART.orange);
    expect(vibeArt(null)).toBe(VIBE_ART.orange);
    expect(vibeArt("teal")).toBe(VIBE_ART.orange);
    expect(vibeArt("toString")).toBe(VIBE_ART.orange);
  });
});
