import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";

/** How long the pager may take to glide to a tapped day; its own scroll events are ignored meanwhile. */
const GLIDE_MS = 700;

/** Keeps the strip of days and the pager below it on the same day, whichever of the two is used. */
export function useDayPager(count: number, initialDay: number) {
  const strip = useRef<HTMLDivElement>(null);
  const pager = useRef<HTMLDivElement>(null);
  const glidingUntil = useRef(0);
  const last = Math.max(count - 1, 0);
  const [selected, setSelected] = useState(Math.min(initialDay, last));

  // The pager goes back to the day to open on when that changes (at midnight) or the trip's length does, so the
  // strip has to as well.
  const [opened, setOpened] = useState({ initialDay, last });
  if (opened.initialDay !== initialDay || opened.last !== last) {
    setOpened({ initialDay, last });
    setSelected(Math.min(initialDay, last));
  }

  const pageLeft = (index: number) => {
    const pages = pager.current?.children;
    const page = pages?.[index] as HTMLElement | undefined;
    const first = pages?.[0] as HTMLElement | undefined;
    return page && first ? page.offsetLeft - first.offsetLeft : 0;
  };

  const goTo = (index: number) => {
    const day = Math.min(Math.max(index, 0), last);
    setSelected(day);
    glidingUntil.current = performance.now() + GLIDE_MS;
    pager.current?.scrollTo({ left: pageLeft(day), behavior: prefersStill() ? "auto" : "smooth" });
  };

  // Opens on the day that was tapped in the calendar, without gliding there.
  useLayoutEffect(() => {
    glidingUntil.current = performance.now() + GLIDE_MS;
    pager.current?.scrollTo({ left: pageLeft(Math.min(initialDay, last)), behavior: "instant" });
  }, [initialDay, last]);

  // Keeps the chosen day in the middle of the strip.
  useEffect(() => {
    const row = strip.current;
    const chip = row?.children[selected] as HTMLElement | undefined;
    if (!row || !chip) return;
    row.scrollTo({
      left: chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2,
      behavior: prefersStill() ? "auto" : "smooth",
    });
  }, [selected]);

  const onScroll = () => {
    const element = pager.current;
    if (!element || performance.now() < glidingUntil.current) return;
    const pageWidth = pageLeft(1);
    if (pageWidth > 0) setSelected(Math.min(last, Math.round(element.scrollLeft / pageWidth)));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(selected + (event.key === "ArrowRight" ? 1 : -1));
  };

  return { strip, pager, selected, goTo, onScroll, onKeyDown };
}
