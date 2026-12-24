"use client";

import { useLayoutEffect, useRef } from "react";
import { moveFromLast } from "./lastShown";

interface AnimatedNumberProps {
  /** Names the number across pages, e.g. "owe:<tripId>", so it moves on from the value it last had. */
  id: string;
  value: number;
  /** Must be a stable function (declared outside the component). */
  format?: (value: number) => string;
}

const whole = (value: number) => String(Math.round(value));

/** A number that counts from the last value shown to the new one. */
export function AnimatedNumber({ id, value, format = whole }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    return moveFromLast(id, value, (now, settled) => {
      // Whole numbers on the way, so centavos don't flicker.
      element.textContent = format(settled ? now : Math.round(now));
    });
  }, [id, value, format]);

  return <span ref={ref}>{format(value)}</span>;
}
