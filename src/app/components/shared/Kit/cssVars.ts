import type { CSSProperties } from "react";

interface Vars {
  /** Place in a staggered entrance. */
  i?: number;
  /** The item's own colour: a category, a vibe, a person. */
  c?: string;
  /** A share from 0 to 1, for bars and rings. */
  p?: number;
}

/** Values the stylesheet reads as --i, --c and --p. The only inline styles the app uses. */
export function cssVars({ i, c, p }: Vars): CSSProperties {
  return {
    ...(i === undefined ? null : { "--i": i }),
    ...(c === undefined ? null : { "--c": c }),
    ...(p === undefined ? null : { "--p": p }),
  } as CSSProperties;
}
