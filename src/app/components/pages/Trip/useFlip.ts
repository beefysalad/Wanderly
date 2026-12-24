import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";

/** Slides the rows of a list (anything with data-id) to where they now are when the list is rearranged. */
export function useFlip(ref: RefObject<HTMLElement | null>, arrangement: string) {
  const before = useRef(new Map<string, { x: number; y: number }>());

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const origin = list.getBoundingClientRect();
    const after = new Map<string, { x: number; y: number }>();
    list.querySelectorAll<HTMLElement>("[data-id]").forEach((row) => {
      const id = row.dataset.id ?? "";
      const box = row.getBoundingClientRect();
      const place = { x: box.left - origin.left, y: box.top - origin.top };
      after.set(id, place);
      const old = before.current.get(id);
      if (!old || prefersStill() || (old.x === place.x && old.y === place.y)) return;
      row.animate(
        [{ transform: `translate(${old.x - place.x}px, ${old.y - place.y}px)` }, { transform: "none" }],
        { duration: 500, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    });
    before.current = after;
  }, [ref, arrangement]);
}
