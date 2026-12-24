import type { CSSProperties } from "react";

/** Position in a staggered entrance, read by the stylesheet as --i. */
export const stagger = (index: number) => ({ "--i": index }) as CSSProperties;
