const WINDOW = 45;
const SLOW_MS = 26;
// A single long gap is a pause (tab switch, garbage collection), not a slow device.
const PAUSE_MS = 250;

/** Watches frame times while scrolling and reports when a run of them averages below ~38fps. */
export function createFrameWatch() {
  let last: number | null = null;
  let total = 0;
  let frames = 0;

  const reset = () => {
    last = null;
    total = 0;
    frames = 0;
  };

  return {
    reset,
    /** Returns true when the last WINDOW frames were slow. */
    frame(now: number) {
      const gap = last === null ? null : now - last;
      last = now;
      if (gap === null || gap > PAUSE_MS) return false;
      total += gap;
      frames += 1;
      if (frames < WINDOW) return false;
      const slow = total / frames > SLOW_MS;
      total = 0;
      frames = 0;
      return slow;
    },
  };
}
