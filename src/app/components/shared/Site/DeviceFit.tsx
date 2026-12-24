"use client";

import { useEffect, useRef } from "react";
import { fitToDevice } from "./engine/deviceFit";

/** Switches the surrounding .site (or .app) to its lighter version on devices that need it. */
export function DeviceFit({ scope = ".site" }: { scope?: ".site" | ".app" }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(scope);
    return root ? fitToDevice(root) : undefined;
  }, [scope]);

  return <span ref={ref} hidden />;
}
