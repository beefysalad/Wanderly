"use client";

import { useEffect, useRef } from "react";
import { addPainters, pageTop, prefersStill } from "../../shared/Site/engine/scrollEngine";
import { segment } from "../../shared/Site/engine/scrollMath";

const ROUTE = "M50 0C110 18 95 30 40 36S-5 58 60 66 70 92 50 100";

/** The winding line behind the three steps, drawn downwards as the page is scrolled. */
export function RouteLine() {
  const drawn = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const line = drawn.current;
    const route = line?.parentElement;
    if (!line || !route || prefersStill()) return;
    let top = 0;
    let length = 0;
    return addPainters([
      {
        measure() {
          top = pageTop(route);
          length = route.offsetHeight;
        },
        paint(y, { height }) {
          const progress = segment(y, top - height * 0.6, top + length - height * 0.6);
          line.style.clipPath = `inset(-2% -20% ${100 - progress * 102}% -20%)`;
        },
      },
    ]);
  }, []);

  return (
    <>
      <svg preserveAspectRatio='none' viewBox='0 0 100 100' aria-hidden='true'>
        <path d={ROUTE} stroke='#16213d' />
      </svg>
      <svg ref={drawn} preserveAspectRatio='none' viewBox='0 0 100 100' aria-hidden='true'>
        <path d={ROUTE} stroke='#fbbf24' />
      </svg>
    </>
  );
}
