"use client";

import { useEffect } from "react";
import { addPainters, prefersStill } from "../../shared/Site/engine/scrollEngine";
import { landingPainters } from "./landingPainters";

/** Runs the landing page's scroll-linked effects. The sections themselves stay server-rendered. */
export function LandingMotion() {
  useEffect(() => addPainters(landingPainters(prefersStill())), []);
  return null;
}
