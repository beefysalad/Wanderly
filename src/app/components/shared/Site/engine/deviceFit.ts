import { onSlowScroll } from "./scrollEngine";

/**
 * How much to simplify:
 * - `software`: no GPU, so every full-screen layer is blended by the processor. Fewest layers.
 * - `slow`: there is a GPU but scrolling still can't keep up. No blurs and no idle motion.
 */
export type Lite = "software" | "slow";

let lite: Lite | null = null;

export const isLite = () => lite !== null;

function hasGpu() {
  try {
    const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

/** Marks the site with data-lite when the device needs the lighter version, at load or once scrolling lags. */
export function fitToDevice(site: HTMLElement) {
  const apply = (level: Lite) => {
    lite = level;
    site.dataset.lite = level;
  };
  if (lite) apply(lite);
  else if (!hasGpu()) apply("software");
  return onSlowScroll(() => {
    if (!lite) apply("slow");
  });
}
