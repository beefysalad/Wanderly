import { describe, expect, it } from "vitest";
import { easeInOut, follow, passing, segment, through } from "./scrollMath";

describe("scroll math", () => {
  it("holds a segment between 0 and 1", () => {
    expect(segment(0.1, 0.2, 0.6)).toBe(0);
    expect(segment(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(segment(0.9, 0.2, 0.6)).toBe(1);
  });

  it("eases from 0 to 1 through the middle", () => {
    expect([easeInOut(0), easeInOut(0.5), easeInOut(1)]).toEqual([0, 0.5, 1]);
  });

  it("measures a pinned section by the distance it stays pinned", () => {
    const box = { top: 1000, height: 3000 };
    expect(through(box, 1000, 800)).toBe(0);
    expect(through(box, 2100, 800)).toBeCloseTo(0.5);
    expect(through(box, 3200, 800)).toBe(1);
  });

  it("measures an element from entering to leaving the screen", () => {
    const box = { top: 1000, height: 200 };
    expect(passing(box, 200, 800)).toBe(0);
    expect(passing(box, 700, 800)).toBeCloseTo(0.5);
    expect(passing(box, 1200, 800)).toBe(1);
  });

  it("follows the scroll smoothly but never chases a jump", () => {
    expect(follow(0, 100, 800)).toBeCloseTo(16);
    expect(follow(99.8, 100, 800)).toBe(100);
    expect(follow(0, 5000, 800)).toBe(5000);
  });
});
