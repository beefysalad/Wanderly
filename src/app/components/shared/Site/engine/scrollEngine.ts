import { follow } from "./scrollMath";

export interface Viewport {
  width: number;
  /** The small viewport height (100svh), so phone toolbars sliding away don't move anything. */
  height: number;
}

/** One scroll-linked effect. It reads layout in `measure` and only writes styles in `paint`. */
export interface Painter {
  measure?: (viewport: Viewport) => void;
  paint: (y: number, viewport: Viewport) => void;
}

const painters = new Set<Painter>();
let viewport: Viewport = { width: 0, height: 0 };
let current = 0;
let running = false;
let measureQueued = false;
let stop: (() => void) | null = null;

/** True when the visitor asked for less motion: pages then show their finished state. */
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

const paintAll = () => painters.forEach((painter) => painter.paint(current, viewport));

function measureAll() {
  measureQueued = false;
  if (!painters.size) return;
  viewport = { width: document.documentElement.clientWidth, height: smallViewportHeight() };
  painters.forEach((painter) => painter.measure?.(viewport));
  paintAll();
}

function queueMeasure() {
  if (measureQueued) return;
  measureQueued = true;
  requestAnimationFrame(measureAll);
}

function tick() {
  current = follow(current, window.scrollY, viewport.height);
  paintAll();
  if (current !== window.scrollY && painters.size) requestAnimationFrame(tick);
  else running = false;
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
  added.forEach((painter) => painters.add(painter));
  measureAll();
  return () => {
    added.forEach((painter) => painters.delete(painter));
    if (!painters.size) {
      stop?.();
      stop = null;
    }
  };
}
