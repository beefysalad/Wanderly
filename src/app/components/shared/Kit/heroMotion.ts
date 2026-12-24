"use client";

import { useEffect, type RefObject } from "react";
import { addPainters, onMotionPreferenceChange, prefersStill, type Painter } from "../Site/engine/scrollEngine";

/** How far each layer of a landscape lags behind the page, sky first. */
const LAYER_DRIFT = [0.42, 0.34, 0.2, 0.06];

/** Drifts a hero's landscape, or a slab's big icon, and fades its text as the page scrolls past it. */
export function useHeroMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;
    // Looked up each time: a cover photo can arrive, change or fail to load while the page is open.
    const layers = () => [...hero.querySelectorAll<HTMLElement>("[data-layer]")];
    const text = hero.querySelector<HTMLElement>(".htxt");
    const mega = hero.querySelector<HTMLElement>(".mega");
    let height = 1;

    const painter: Painter = {
      measure: () => {
        height = hero.offsetHeight || 1;
      },
      area: () => ({ top: 0, height }),
      paint: (scroll) => {
        const y = Math.max(0, scroll);
        hero.toggleAttribute("data-live", y < height);
        layers().forEach((layer, index) => {
          layer.style.transform = `translate3d(0,${y * LAYER_DRIFT[index]}px,0)`;
        });
        if (text) {
          text.style.opacity = String(Math.max(0, 1 - y / (height * 0.72)));
          text.style.transform = `translate3d(0,${y * 0.16}px,0)`;
        }
        if (mega) mega.style.transform = `translate3d(0,${y * 0.3}px,0) rotate(${-10 + y * 0.03}deg)`;
      },
    };

    let stop: (() => void) | null = null;
    const run = () => {
      stop?.();
      stop = null;
      if (prefersStill()) {
        [...layers(), text, mega].forEach((element) => {
          if (!element) return;
          element.style.transform = "";
          element.style.opacity = "";
        });
      } else stop = addPainters([painter]);
    };
    run();
    const unwatch = onMotionPreferenceChange(run);
    return () => {
      unwatch();
      stop?.();
    };
  }, [ref]);
}
