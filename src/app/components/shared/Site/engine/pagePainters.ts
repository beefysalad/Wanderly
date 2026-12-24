import { pageTop, type Painter } from "./scrollEngine";
import { clamp, passing, segment, type Box } from "./scrollMath";

/** Within a screen of being visible. */
const onScreen = (box: Box, y: number, height: number) =>
  y + height * 2 > box.top && y - height < box.top + box.height;

/** [data-par] layers drift at their own speed while their section crosses the screen. */
export function parallax(root: HTMLElement): Painter {
  let layers: { el: HTMLElement; depth: number; box: Box }[] = [];
  return {
    measure() {
      layers = [...root.querySelectorAll<HTMLElement>("[data-par]")].map((el) => {
        const section = el.closest("section");
        return { el, depth: Number(el.dataset.par), box: { top: pageTop(section), height: section?.offsetHeight ?? 0 } };
      });
    },
    paint(y, { height }) {
      layers.forEach(({ el, depth, box }) => {
        if (!onScreen(box, y, height)) return;
        const progress = passing(box, y, height);
        // Artwork at the top of a page rests where it was drawn; anything further down is centred on its section.
        const offset = progress - (box.top < height ? height / (height + box.height) : 0.5);
        el.style.transform = `translateY(${offset * (depth - 1.6) * -130}px) scale(1.12)`;
      });
    },
  };
}

/** [data-light] text brightens word by word as it is scrolled past. */
export function litText(root: HTMLElement): Painter {
  let texts: { words: HTMLElement[]; box: Box; lit?: number }[] = [];
  return {
    measure() {
      texts = [...root.querySelectorAll<HTMLElement>("[data-light]")].map((el) => ({
        words: [...el.children] as HTMLElement[],
        box: { top: pageTop(el), height: el.offsetHeight },
      }));
    },
    paint(y, { height }) {
      texts.forEach((text) => {
        const { words, box } = text;
        const lit = segment(passing(box, y, height), 0.2, 0.66) * words.length;
        if (lit === text.lit) return;
        text.lit = lit;
        words.forEach((word, index) => (word.style.opacity = String(clamp(lit - index + 0.16, 0.16, 1))));
      });
    },
  };
}
