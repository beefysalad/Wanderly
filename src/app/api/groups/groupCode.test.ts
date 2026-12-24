import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_GROUP_CODE } from "./demoTrip";
import { generateGroupCode } from "./groupCode";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

afterEach(() => vi.restoreAllMocks());

describe("generateGroupCode", () => {
  it("returns six characters without look-alikes", () => {
    for (let i = 0; i < 200; i++) expect(generateGroupCode()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  });

  it("never returns the demo trip's code", () => {
    const random = vi.spyOn(Math, "random");
    for (const char of DEMO_GROUP_CODE) random.mockReturnValueOnce((CHARS.indexOf(char) + 0.5) / CHARS.length);
    random.mockReturnValue(0);

    expect(generateGroupCode()).toBe("AAAAAA");
  });
});
