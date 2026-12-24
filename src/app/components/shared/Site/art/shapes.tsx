import type { ReactNode } from "react";

/** Two speeds, so neighbouring waves slide past each other. */
export type Drift = "a" | "b";

interface SheetProps {
  children: ReactNode;
  /** Slides the whole sheet: moving parts inside an SVG would make the browser redraw it every frame. */
  drift?: Drift;
  align?: "xMidYMid slice" | "xMidYMax slice";
}

/** One transparent sheet of a picture. Sheets stack, all sharing the same 1600 by 1000 drawing area. */
export function Sheet({ children, drift, align = "xMidYMax slice" }: SheetProps) {
  return (
    <svg
      className={drift ? `drift ${drift}` : undefined}
      viewBox='0 0 1600 1000'
      preserveAspectRatio={align}
      aria-hidden='true'
    >
      {children}
    </svg>
  );
}

interface PlacedProps {
  x: number;
  y: number;
  scale: number;
  fill: string;
}

/** A band of sea from its crest down past the bottom of the picture. */
export function Wave({ y, height, fill }: { y: number; height: number; fill: string }) {
  const crests = Array.from({ length: 10 }, () => `q50 ${-height} 100 0t100 0`).join("");
  return <path d={`M-100 ${y}${crests}V1100H-100Z`} fill={fill} />;
}

export function Palm({ x, y, scale, fill }: PlacedProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
      <path d='M-7 0Q8-90 34-168l9 4Q22-84 12 0Z' />
      <path d='M38-166Q-14-216-62-170-10-186 38-166ZM38-166Q10-240-40-240 14-216 38-166ZM38-166Q60-244 116-230 62-214 38-166ZM38-166Q96-206 134-150 88-176 38-166ZM38-166Q72-150 80-96 60-140 38-166Z' />
    </g>
  );
}

/** An outrigger boat rocking on the spot. */
export function Boat({ x, y, scale, fill, sail }: PlacedProps & { sail: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className='bob'>
        <path d='M-150-14Q0 34 160-26 130 26 80 30H-80Q-130 26-150-14Z' fill={fill} />
        <path d='M-90 44H110' stroke={fill} strokeWidth='8' strokeLinecap='round' />
        <path d='M-60 8L-74 44M70 8L84 44' stroke={fill} strokeWidth='5' />
        <path d='M-6-6V-190L104-22Z' fill={sail} />
        <path d='M-16-10V-160L-84-20Z' fill={sail} opacity='.78' />
      </g>
    </g>
  );
}

export function Bird({ x, y, scale, fill }: PlacedProps) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d='M-40 6Q-20-20 0 4 20-20 40 6 20-6 0 14-20-6-40 6Z'
      fill={fill}
    />
  );
}
