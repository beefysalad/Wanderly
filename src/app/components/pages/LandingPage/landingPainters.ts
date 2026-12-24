import { isLite } from "../../shared/Site/engine/deviceFit";
import { pageTop, type Painter } from "../../shared/Site/engine/scrollEngine";
import { easeInOut, passing, segment, through, type Box } from "../../shared/Site/engine/scrollMath";

// Below these widths the stylesheet switches layout too (landing.css).
const PHONE_LAYOUT = 860;
const SWIPE_DAYS = 760;

const byId = (id: string) => document.getElementById(id) as HTMLElement;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const boxOf = (el: HTMLElement): Box => ({ top: pageTop(el), height: el.offsetHeight });
/** Blurring a full screen on every frame is too heavy for phones and slow computers. */
const blur = (px: number, width: number) => (px > 0 && width > PHONE_LAYOUT && !isLite() ? `blur(${px}px)` : "none");

/** The bay shrinks into a phone while its layers drift apart and the headline makes way. */
function heroZoom(still: boolean): Painter {
  const section = byId("top");
  const scene = byId("scene");
  const layers = [...scene.children] as HTMLElement[];
  const phone = byId("phone");
  const headline = byId("hero");
  const shade = byId("hshade");
  const sides = all("#top .side");
  let box: Box = { top: 0, height: 0 };
  let frame = { width: 0, height: 0, drop: 0 };

  return {
    area: () => box,
    measure({ width, height }) {
      box = boxOf(section);
      const small = width <= PHONE_LAYOUT;
      frame = {
        width: Math.min(310, width * 0.76),
        height: Math.min(small ? height * 0.62 : height * 0.74, 630),
        drop: small ? height * 0.06 : 0,
      };
      phone.style.width = `${frame.width}px`;
      phone.style.height = `${frame.height}px`;
      phone.style.marginTop = `${frame.drop}px`;
    },
    paint(y, { width, height }) {
      const progress = still ? 0 : through(box, y, height);
      const zoom = easeInOut(segment(progress, 0.08, 0.68));
      const insetY = ((height - frame.height) / 2) * zoom;
      const insetX = ((width - frame.width) / 2) * zoom;
      const drop = frame.drop * zoom;
      scene.style.clipPath = zoom
        ? `inset(${insetY + drop}px ${insetX}px ${insetY - drop}px ${insetX}px round ${44 * zoom}px)`
        : "none";
      layers.forEach((layer, i) => {
        const shift = (i - 1) * -14 * progress + drop * 0.8;
        layer.style.transform = `translateY(${shift}px) scale(${1.22 - 0.22 * zoom + i * 0.035 * (1 - zoom)})`;
      });

      const leaving = segment(progress, 0.06, 0.3);
      headline.style.opacity = String(1 - leaving);
      headline.style.transform = `translateY(${-90 * leaving}px)`;
      headline.style.filter = blur(14 * leaving, width);
      headline.style.visibility = leaving >= 1 ? "hidden" : "visible";
      shade.style.opacity = String(1 - leaving);
      phone.style.opacity = String(segment(progress, 0.62, 0.78));

      const arriving = easeInOut(segment(progress, 0.6, 0.85));
      sides.forEach((side, i) => {
        side.style.opacity = String(arriving);
        side.style.transform =
          width <= PHONE_LAYOUT
            ? `translateY(${30 * (1 - arriving)}px)`
            : `translate(${(i ? 1 : -1) * 90 * (1 - arriving)}px,-50%)`;
      });
    },
  };
}

/** Vertical scroll moves the days sideways; each picture trails a little behind its card. */
function sidewaysDays(): Painter {
  const section = byId("days");
  const track = byId("track");
  const pictures = all("#days .pic>div");
  let box: Box = { top: 0, height: 0 };
  return {
    area: () => box,
    measure() {
      box = boxOf(section);
    },
    paint(y, { width, height }) {
      const swiped = width <= SWIPE_DAYS;
      const at = swiped ? 0 : through(box, y, height) * (pictures.length - 1);
      track.style.transform = swiped ? "" : `translateX(${-at * width}px)`;
      pictures.forEach((el, i) => (el.style.transform = swiped ? "" : `translateX(${(at - i) * width * 0.22}px)`));
    },
  };
}

/** Each cost card shrinks and leans back as the next one slides over it. */
function stackingCards(): Painter {
  const section = byId("costs");
  const cards = all("#costs .card");
  let box: Box = { top: 0, height: 0 };
  let tops: number[] = [];
  return {
    area: () => box,
    measure() {
      box = boxOf(section);
      // A stuck card reports where it is stuck, so unstick them while measuring.
      cards.forEach((card) => (card.style.position = "relative"));
      tops = cards.map(pageTop);
      cards.forEach((card) => (card.style.position = ""));
    },
    paint(y, { height }) {
      cards.forEach((card, i) => {
        const next = tops[i + 1];
        const covered = next ? segment(y, next - height, next - 110) : 0;
        card.style.transform = `scale(${1 - 0.09 * covered}) rotate(${(i % 2 ? 1 : -1) * 1.2 * covered}deg)`;
      });
    },
  };
}

/** The ticket swings up flat and its code flips over one tile at a time. */
function tiltingTicket(): Painter {
  const section = byId("code");
  const ticket = byId("ticket");
  const tiles = all("#ticket .tiles input");
  let box: Box = { top: 0, height: 0 };
  return {
    area: () => box,
    measure() {
      box = boxOf(section);
    },
    paint(y, { height }) {
      const landed = box.top + Math.max(0, box.height - height) * 0.6 + 40;
      const t = easeInOut(segment(y, box.top - height * 0.55, landed));
      const left = 1 - t;
      ticket.style.transform = `translateY(${140 * left}px) rotateX(${48 * left}deg) rotateZ(${-7 * left}deg) scale(${0.84 + 0.16 * t})`;
      tiles.forEach((tile, i) => {
        tile.style.transform = `rotateX(${90 * (1 - segment(t, 0.25 + i * 0.09, 0.6 + i * 0.08))}deg)`;
      });
    },
  };
}

/** The sun rises until it fills the screen, then the promise comes into focus and the meter fills. */
function risingSun(): Painter {
  const section = byId("promise");
  const disc = byId("disc");
  const text = byId("pin");
  const fill = byId("fill");
  let box: Box = { top: 0, height: 0 };
  return {
    area: () => box,
    measure() {
      box = boxOf(section);
    },
    paint(y, { width, height }) {
      const progress = through(box, y, height);
      const rise = easeInOut(segment(progress, 0, 0.5));
      disc.style.clipPath = `circle(${8 + rise * 72}vmax at 50% ${88 - 38 * rise}%)`;
      const shown = segment(progress, 0.3, 0.55);
      text.style.opacity = String(shown);
      text.style.filter = blur(18 * (1 - shown), width);
      text.style.transform = `scale(${1.08 - 0.08 * shown})`;
      fill.style.transform = `scaleX(calc(var(--share, 0) * ${segment(progress, 0.45, 0.95)}))`;
    },
  };
}

function closingSea(): Painter {
  const section = byId("go");
  const layers = [...byId("dusk").children] as HTMLElement[];
  let box: Box = { top: 0, height: 0 };
  return {
    area: () => box,
    measure() {
      box = boxOf(section);
    },
    paint(y, { height }) {
      const ahead = 1 - passing(box, y, height);
      layers.forEach((layer, i) => (layer.style.transform = `translateY(${(5 - i) * -26 * ahead}px) scale(1.08)`));
    },
  };
}

/** Every scroll-linked effect on the landing page; with reduced motion only the hero's resting layout. */
export function landingPainters(still: boolean): Painter[] {
  if (still) return [heroZoom(true)];
  return [heroZoom(false), sidewaysDays(), stackingCards(), tiltingTicket(), risingSun(), closingSea()];
}
