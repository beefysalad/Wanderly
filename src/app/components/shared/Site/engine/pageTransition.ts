import { prefersStill } from "./scrollEngine";

export interface Point {
  x: number;
  y: number;
}

interface Transition {
  sweep: HTMLElement;
  /** Replaced when another link is tapped before the screen is covered: the latest tap wins. */
  navigate: () => void;
  navigated: boolean;
  animations: Animation[];
  giveUp: ReturnType<typeof setTimeout>;
}

const EASING = "cubic-bezier(.7,0,.2,1)";
const COVER_MS = 560;
const LIFT_MS = 700;
const AUTH_MS = 950;
// If the next page never arrives, don't leave the visitor looking at an amber screen.
const GIVE_UP_MS = 6000;

let active: Transition | null = null;
let origin: Point | null = null;

const circle = (radius: string, { x, y }: Point) => `circle(${radius} at ${x}px ${y}px)`;
const centre = (): Point => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
const animates = () => typeof document.body.animate === "function" && !prefersStill();

/** Ends the transition at once. Cancelling the animations also brings back a login screen that was closing. */
function endTransition() {
  if (!active) return;
  const { sweep, animations, giveUp } = active;
  active = null;
  clearTimeout(giveUp);
  window.removeEventListener("popstate", endTransition);
  sweep.remove();
  animations.forEach((animation) => animation.cancel());
}

function leave(transition: Transition) {
  if (active !== transition || transition.navigated) return;
  transition.navigated = true;
  transition.navigate();
}

function begin(navigate: () => void): Transition {
  endTransition();
  const sweep = document.createElement("div");
  // Lives on <body>, so it outlasts the page being replaced underneath it.
  sweep.className = "site-sweep";
  sweep.setAttribute("aria-hidden", "true");
  document.body.append(sweep);

  const transition: Transition = {
    sweep,
    navigate,
    navigated: false,
    animations: [],
    giveUp: setTimeout(() => {
      // Animations stand still in a background tab; the navigation itself must not.
      leave(transition);
      endTransition();
    }, GIVE_UP_MS),
  };
  active = transition;
  // Back or forward during the transition: the browser has already decided where to go.
  window.addEventListener("popstate", endTransition);
  return transition;
}

/** Plays a clip-path animation and runs `done` unless the transition was ended meanwhile. */
function play(
  transition: Transition,
  element: HTMLElement,
  [from, to]: [string, string],
  duration: number,
  done: () => void,
) {
  const animation = element.animate([{ clipPath: from }, { clipPath: to }], {
    duration,
    easing: EASING,
    fill: "forwards",
  });
  transition.animations.push(animation);
  animation.onfinish = () => {
    if (active === transition) done();
  };
}

/** Covers the screen in amber from the tapped point, then navigates. The next page lifts it. */
export function coverThen(from: Point | null, navigate: () => void) {
  if (!animates()) return navigate();
  if (active && !active.navigated) {
    active.navigate = navigate;
    return;
  }
  origin = from ?? centre();
  const transition = begin(navigate);
  const shape: [string, string] = [circle("0", origin), circle("150%", origin)];
  play(transition, transition.sweep, shape, COVER_MS, () => leave(transition));
}

/** Slides the amber away upwards, if it is there. */
export function liftSweep() {
  if (!active) return;
  // The page changed for another reason before we got to navigate, e.g. a redirect.
  if (!active.navigated) return endTransition();
  play(active, active.sweep, ["inset(0 0 0 0)", "inset(0 0 100% 0)"], LIFT_MS, endTransition);
}

/** Opens login or register over the amber, growing out of the point that was tapped. */
export function openOverSweep(screen: HTMLElement) {
  if (!active) return;
  const from = origin ?? centre();
  play(active, screen, [circle("0", from), circle("150%", from)], AUTH_MS, endTransition);
}

/** The reverse: login or register shrinks back into that point, then navigates. */
export function closeOverSweep(screen: HTMLElement, navigate: () => void) {
  if (!animates()) return navigate();
  if (active && !active.navigated) return;
  const to = origin ?? centre();
  const transition = begin(navigate);
  play(transition, screen, [circle("150%", to), circle("0", to)], AUTH_MS, () => leave(transition));
}
