"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { watchEntrances, watchLiveSections } from "./engine/entrances";
import { litText, parallax } from "./engine/pagePainters";
import { addPainters, onMotionPreferenceChange, prefersStill } from "./engine/scrollEngine";

/** One public page. Drives the effects its markup asks for: data-in, data-count, data-par and data-light. */
export function SitePage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // Turning "reduce motion" on or off mid-visit draws the page afresh, without half-finished effects.
  const [version, setVersion] = useState(0);

  useEffect(() => onMotionPreferenceChange(() => setVersion((current) => current + 1)), []);

  useEffect(() => {
    const page = ref.current;
    if (!page || prefersStill()) return;
    const stops = [watchLiveSections(page), watchEntrances(page), addPainters([parallax(page), litText(page)])];
    return () => stops.forEach((stop) => stop());
  }, [version]);

  return (
    <main key={version} ref={ref} className='page'>
      {children}
    </main>
  );
}
