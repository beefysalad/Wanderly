"use client";

import { useEffect, useRef } from "react";
import { fitToDevice } from "./engine/deviceFit";

/** Switches the surrounding .site to its lighter version on devices that need it. */
export function DeviceFit() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const site = ref.current?.closest<HTMLElement>(".site");
    return site ? fitToDevice(site) : undefined;
  }, []);

  return <span ref={ref} hidden />;
}
