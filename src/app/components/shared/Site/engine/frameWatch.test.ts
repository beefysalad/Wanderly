import { describe, expect, it } from "vitest";
import { createFrameWatch } from "./frameWatch";

const run = (gap: number, frames: number) => {
  const watch = createFrameWatch();
  let slow = false;
  for (let i = 0; i < frames; i++) slow = watch.frame(i * gap) || slow;
  return slow;
};

describe("frame watch", () => {
  it("is content with 60 and 50 frames a second", () => {
    expect(run(16.7, 200)).toBe(false);
    expect(run(20, 200)).toBe(false);
  });

  it("reports a sustained 30 frames a second, but not a short stutter", () => {
    expect(run(33.4, 60)).toBe(true);
    expect(run(33.4, 20)).toBe(false);
  });

  it("ignores one long pause", () => {
    const watch = createFrameWatch();
    let slow = false;
    for (let i = 0; i < 100; i++) slow = watch.frame(i * 16.7 + (i > 20 ? 4000 : 0)) || slow;
    expect(slow).toBe(false);
  });
});
