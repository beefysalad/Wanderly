"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { watchEntrances } from "./engine/entrances";
import { litText, parallax } from "./engine/pagePainters";
import { addPainters, prefersStill } from "./engine/scrollEngine";

/** One public page. Drives the effects its markup asks for: data-in, data-count, data-par and data-light. */
export function SitePage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = ref.current;
    if (!page || prefersStill()) return;
    const stopEntrances = watchEntrances(page);
    const stopPainters = addPainters([parallax(page), litText(page)]);
    return () => {
      stopEntrances();
      stopPainters();
    };
  }, []);

  return (
    <main ref={ref} className='page'>
      {children}
    </main>
  );
}
