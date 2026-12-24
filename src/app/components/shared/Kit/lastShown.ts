import { prefersStill } from "../Site/engine/scrollEngine";

/** The last value each number and bar showed, so the next page carries on from there instead of from zero. */
const shown = new Map<string, number>();

const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

/**
 * Moves from the value last shown under `key` to `to`, calling `draw` each frame.
 * Returns a function that stops it.
 */
export function moveFromLast(key: string, to: number, draw: (value: number, settled: boolean) => void) {
  const from = shown.get(key) ?? 0;
  shown.set(key, to);
  if (from === to || prefersStill()) {
    draw(to, true);
    return () => {};
  }

  const duration = from ? 600 : 1100;
  const start = performance.now();
  let frame = requestAnimationFrame(step);
  function step(now: number) {
    const progress = Math.min(1, Math.max(0, (now - start) / duration));
    if (progress === 1) return draw(to, true);
    draw(from + (to - from) * easeOutQuart(progress), false);
    frame = requestAnimationFrame(step);
  }
  draw(from, false);
  return () => cancelAnimationFrame(frame);
}
