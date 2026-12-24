export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** How far `p` has travelled from `from` to `to`, held between 0 and 1. */
export const segment = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export interface Box {
  top: number;
  height: number;
}

/** Progress through a tall section whose stage stays pinned: 0 when it pins, 1 when it lets go. */
export const through = (box: Box, y: number, viewport: number) => clamp((y - box.top) / (box.height - viewport));

/** Progress across the screen: 0 as the element enters at the bottom, 1 as it leaves at the top. */
export const passing = (box: Box, y: number, viewport: number) =>
  clamp((y + viewport - box.top) / (box.height + viewport));

/** The next smoothed position on the way to `target`; long jumps and the last fraction land at once. */
export function follow(current: number, target: number, viewport: number) {
  const distance = Math.abs(target - current);
  return distance < 0.4 || distance > viewport * 3 ? target : current + (target - current) * 0.16;
}
