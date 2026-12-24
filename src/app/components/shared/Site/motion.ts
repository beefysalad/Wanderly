import { useReducedMotion } from "framer-motion";

// The design's signature ease-out, used by almost every entrance in the signed-in app.
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Entrance travel distance in px (the design's "showy" level); none for reduced motion. */
export function useRevealDistance(distance = 26) {
  return useReducedMotion() ? 0 : distance;
}
