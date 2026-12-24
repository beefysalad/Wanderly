/** The pieces the landscapes are built from, on a 1000 x 1000 drawing. */

export const Wave = ({ y, height, fill }: { y: number; height: number; fill: string }) => (
  <path d={`M-200 ${y}${`q50 ${-height} 100 0t100 0`.repeat(10)}V1100H-200Z`} fill={fill} />
);

export const Palm = ({ x, y, scale, fill }: { x: number; y: number; scale: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
    <path d='M-7 0Q8-90 34-168l9 4Q22-84 12 0Z' />
    <path d='M38-166Q-14-216-62-170-10-186 38-166ZM38-166Q10-240-40-240 14-216 38-166ZM38-166Q60-244 116-230 62-214 38-166ZM38-166Q96-206 134-150 88-176 38-166ZM38-166Q72-150 80-96 60-140 38-166Z' />
  </g>
);

export const Boat = ({ x, y, scale, fill, sail }: { x: number; y: number; scale: number; fill: string; sail: string }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d='M-150-14Q0 34 160-26 130 26 80 30H-80Q-130 26-150-14Z' fill={fill} />
    <path d='M-90 44H110' stroke={fill} strokeWidth='8' strokeLinecap='round' />
    <path d='M-60 8L-74 44M70 8L84 44' stroke={fill} strokeWidth='5' />
    <path d='M-6-6V-190L104-22Z' fill={sail} />
    <path d='M-16-10V-160L-84-20Z' fill={sail} opacity='.78' />
  </g>
);

export const Pine = ({ x, y, scale, fill }: { x: number; y: number; scale: number; fill: string }) => (
  <path
    transform={`translate(${x} ${y}) scale(${scale})`}
    d='M0-190 38-120H22L58-60H34L76 0H-76L-34-60H-58L-22-120H-38Z'
    fill={fill}
  />
);

export const Hill = ({ y, height, shift, fill }: { y: number; height: number; shift: number; fill: string }) => (
  <path
    d={`M-200 ${y}Q${-40 + shift} ${y - height} ${160 + shift} ${y - height * 0.3}T${520 + shift} ${y - height * 0.5}T${880 + shift} ${y - height * 0.2}T1240 ${y - height * 0.4}V1100H-200Z`}
    fill={fill}
  />
);

/** A building; `lights` turns on its windows. */
export const Tower = ({ x, y, width, fill, lights }: { x: number; y: number; width: number; fill: string; lights?: string }) => (
  <>
    <path d={`M${x} 1100V${y}H${x + width}V1100Z`} fill={fill} />
    {lights
      ? [0, 1, 2, 3, 4, 5].map((window) => (
          <rect
            key={window}
            x={x + 14 + (window % 2) * (width / 2 - 4)}
            y={y + 26 + (window >> 1) * 46}
            width={width / 2 - 24}
            height='20'
            rx='3'
            fill={(window * 7 + x) % 3 ? lights : fill}
            opacity='.85'
          />
        ))
      : null}
  </>
);

export const Sun = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <>
    <circle cx={x} cy={y} r={r * 1.5} fill={fill} opacity='.2' />
    <circle cx={x} cy={y} r={r} fill={fill} />
  </>
);

export const Stars = () => (
  <>
    {Array.from({ length: 26 }, (_, n) => (
      <circle
        key={n}
        cx={(n * 197) % 1000}
        cy={(n * 89) % 330}
        r={1.5 + (n % 3)}
        fill='#f8fafc'
        opacity={(0.35 + (n % 4) * 0.15).toFixed(2)}
      />
    ))}
  </>
);
