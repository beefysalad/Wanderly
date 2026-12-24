"use client";

import { useLayoutEffect, useRef } from "react";
import { cssVars } from "./cssVars";
import { moveFromLast } from "./lastShown";

/** A progress bar that grows from the share it last showed. */
export function Bar({ id, share, color }: { id: string; share: number; color?: string }) {
  const ref = useRef<HTMLElement>(null);
  const target = Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 0;

  useLayoutEffect(
    () => moveFromLast(`bar:${id}`, target, (now) => ref.current?.style.setProperty("--p", String(now))),
    [id, target],
  );

  return (
    <span className='bar' aria-hidden='true'>
      <i ref={ref} style={cssVars({ c: color, p: target })} />
    </span>
  );
}
