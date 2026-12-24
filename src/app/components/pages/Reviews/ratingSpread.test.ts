import { describe, expect, it } from "vitest";
import { ratingSpread } from "./ratingSpread";

describe("ratingSpread", () => {
  it("averages the ratings and shows how they are spread", () => {
    const { average, shares } = ratingSpread([5, 5, 4, 2]);
    expect(average).toBe(4);
    expect(shares.map((share) => share.percent)).toEqual([50, 25, 0, 25, 0]);
  });

  it("is all zeros before the first review", () => {
    expect(ratingSpread([]).average).toBe(0);
    expect(ratingSpread([]).shares.every((share) => share.percent === 0)).toBe(true);
  });
});
