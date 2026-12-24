import { prefersStill } from "./scrollEngine";

export interface Point {
  x: number;
  y: number;
}

const EASING = "cubic-bezier(.7,0,.2,1)";
const COVER_MS = 560;
const LIFT_MS = 700;
const AUTH_MS = 950;
// If the next page never arrives, don't leave the visitor looking at an amber screen.
const GIVE_UP_MS = 6000;

let sweep: HTMLElement | null = null;
let giveUp: ReturnType<typeof setTimeout> | undefined;
let origin: Point | null = null;

const circle = (radius: string, { x, y }: Point) => `circle(${radius} at ${x}px ${y}px)`;
const centre = (): Point => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

function addSweep() {
  sweep?.remove();
  sweep = document.createElement("div");
  // Lives on <body>, so it outlasts the page being replaced underneath it.
  sweep.className = "site-sweep";
  sweep.setAttribute("aria-hidden", "true");
  document.body.append(sweep);
  clearTimeout(giveUp);
  giveUp = setTimeout(liftSweep, GIVE_UP_MS);
  return sweep;
}

function removeSweep(element: HTMLElement | null) {
  element?.remove();
  if (element !== sweep) return;
  sweep = null;
  clearTimeout(giveUp);
}

/** Covers the screen in amber from the tapped point, then navigates. The next page lifts it. */
export function coverThen(from: Point | null, navigate: () => void) {
  if (prefersStill()) return navigate();
  if (sweep) return;
  origin = from ?? centre();
  addSweep()
    .animate([{ clipPath: circle("0", origin) }, { clipPath: circle("150%", origin) }], {
      duration: COVER_MS,
      easing: EASING,
      fill: "forwards",
    })
    .finished.then(navigate, () => undefined);
}

/** Slides the amber away upwards, if it is there. */
export function liftSweep() {
  const lifting = sweep;
  if (!lifting) return;
  lifting
    .animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], {
      duration: LIFT_MS,
      easing: EASING,
      fill: "forwards",
    })
    .finished.then(() => removeSweep(lifting), () => undefined);
}

/** Opens login or register over the amber, growing out of the point that was tapped. */
export function openOverSweep(screen: HTMLElement) {
  const covering = sweep;
  if (!covering) return;
  const from = origin ?? centre();
  screen
    .animate([{ clipPath: circle("0", from) }, { clipPath: circle("150%", from) }], { duration: AUTH_MS, easing: EASING })
    .finished.then(() => removeSweep(covering), () => undefined);
}

/** The reverse: login or register shrinks back into that point, then navigates. */
export function closeOverSweep(screen: HTMLElement, navigate: () => void) {
  if (prefersStill()) return navigate();
  if (sweep) return;
  const to = origin ?? centre();
  addSweep();
  screen
    .animate([{ clipPath: circle("150%", to) }, { clipPath: circle("0", to) }], {
      duration: AUTH_MS,
      easing: EASING,
      fill: "forwards",
    })
    .finished.then(navigate, () => undefined);
}
