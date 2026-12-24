import { createFrameWatch } from "./frameWatch";
import { follow, type Box } from "./scrollMath";

export interface Viewport {
  width: number;
  /** The small viewport height (100svh), so phone toolbars sliding away don't move anything. */
  height: number;
  /** How far the page can scroll. */
  scrollable: number;
}

/** One scroll-linked effect. It reads layout in `measure` and only writes styles in `paint`. */
export interface Painter {
  measure?: (viewport: Viewport) => void;
  /** The part of the page it affects, once measured. Further than a screen away it is left alone. */
  area?: () => Box;
  paint: (y: number, viewport: Viewport) => void;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Each painter, and whether it was near the screen the last time it was drawn. */
const painters = new Map<Painter, boolean>();
const slowListeners = new Set<() => void>();
const frameWatch = createFrameWatch();
let viewport: Viewport = { width: 0, height: 0, scrollable: 1 };
let current = 0;
let running = false;
let measureQueued = false;
let stop: (() => void) | null = null;

/** True when the visitor asked for less motion: pages then show their finished state. */
export const prefersStill = () => window.matchMedia(REDUCED_MOTION).matches;

export function onMotionPreferenceChange(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function pageTop(element: HTMLElement | null) {
  let top = 0;
  for (let el = element; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
  return top;
}

function smallViewportHeight() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;height:100svh;visibility:hidden";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height || window.innerHeight;
}

function isNear(painter: Painter) {
  const area = painter.area?.();
  if (!area) return true;
  return current + viewport.height * 2 > area.top && current - viewport.height < area.top + area.height;
}

function paintAll(force = false) {
  painters.forEach((wasNear, painter) => {
    const near = isNear(painter);
    // Drawn once more on the way out, so a jump past a section leaves it in its finished state.
    if (near || wasNear || force) painter.paint(current, viewport);
    if (near !== wasNear) painters.set(painter, near);
  });
}

function measureAll() {
  measureQueued = false;
  if (!painters.size) return;
  const height = smallViewportHeight();
  viewport = {
    width: document.documentElement.clientWidth,
    height,
    scrollable: Math.max(document.body.scrollHeight - height, 1),
  };
  painters.forEach((_, painter) => painter.measure?.(viewport));
  paintAll(true);
}

function queueMeasure() {
  if (measureQueued) return;
  measureQueued = true;
  requestAnimationFrame(measureAll);
}

function tick(now: number) {
  // Read before anything is written: reading afterwards would force the browser to lay the page out again.
  const target = window.scrollY;
  current = follow(current, target, viewport.height);
  paintAll();
  if (frameWatch.frame(now)) slowListeners.forEach((listener) => listener());
  if (current !== target && painters.size) requestAnimationFrame(tick);
  else {
    running = false;
    frameWatch.reset();
  }
}

/** Calls back whenever scrolling stays well below the screen's frame rate. */
export function onSlowScroll(listener: () => void) {
  slowListeners.add(listener);
  return () => {
    slowListeners.delete(listener);
  };
}

function onScroll() {
  if (running) return;
  running = true;
  requestAnimationFrame(tick);
}

function start() {
  current = window.scrollY;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", queueMeasure);
  // Reviews loading or an FAQ answer opening moves everything below it.
  const resized = new ResizeObserver(queueMeasure);
  resized.observe(document.body);
  void document.fonts?.ready.then(queueMeasure);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", queueMeasure);
    resized.disconnect();
  };
}

/** Runs the painters until the returned function is called. The scroll itself stays native; only drawing is smoothed. */
export function addPainters(added: Painter[]) {
  stop ??= start();
  added.forEach((painter) => painters.set(painter, false));
  measureAll();
  return () => {
    added.forEach((painter) => painters.delete(painter));
    if (!painters.size) {
      stop?.();
      stop = null;
    }
  };
}
