import { useId, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { Bird, Boat, Palm, Sheet, Wave } from "./shapes";

const TIMES = {
  sunset: {
    sky: ["#0b1437", "#7c2d12", "#f97316"], sun: ["#fde68a", "#fb923c"], sunY: 520, far: "#7c2d12", near: "#431407",
    sea: ["#c2410c", "#7c2d12", "#1e1b3a", "#0f172a", "#020617"], sail: "#fef3c7", stars: false,
  },
  moonlight: {
    sky: ["#020617", "#0f1f4d", "#312e81"], sun: ["#f8fafc", "#c7d2fe"], sunY: 500, far: "#1e1b4b", near: "#0b1030",
    sea: ["#3730a3", "#1e1b4b", "#141a3c", "#0a1024", "#020617"], sail: "#e0e7ff", stars: true,
  },
  dusk: {
    sky: ["#020617", "#111c44", "#9a3412"], sun: ["#fdba74", "#ea580c"], sunY: 850, far: "#1e1b3a", near: "#0f172a",
    sea: ["#7c2d12", "#1e1b3a", "#0f172a", "#070d20", "#01030c"], sail: "#fdba74", stars: true,
  },
  dawn: {
    sky: ["#1e3a8a", "#f97316", "#fcd34d"], sun: ["#fffbeb", "#fbbf24"], sunY: 500, far: "#c2410c", near: "#7c2d12",
    sea: ["#f59e0b", "#c2410c", "#1e3a8a", "#172554", "#020617"], sail: "#fffbeb", stars: false,
  },
};

const STARS = Array.from({ length: 46 }, (_, n) => ({
  cx: (n * 397) % 1600,
  cy: (n * 173) % 420,
  r: Number((1 + (n % 3) * 0.7).toFixed(1)),
  opacity: Number((0.3 + (n % 4) * 0.17).toFixed(2)),
}));

/** The sun or moon's reflection: seven bars narrowing towards the viewer. */
const GLINTS = Array.from({ length: 7 }, (_, n) => ({
  x: 590 + n * 20,
  y: 626 + n * 24,
  width: 420 - n * 40,
  height: 7 - n * 0.5,
  opacity: Number((0.75 - n * 0.09).toFixed(2)),
}));

function Layer({ children }: { children: ReactNode }) {
  return (
    <div>
      <Sheet align='xMidYMid slice'>{children}</Sheet>
    </div>
  );
}

interface SeaSceneProps {
  time: keyof typeof TIMES;
  id?: string;
  className?: string;
  /** Moves the whole scene with the scroll. */
  parallax?: number;
}

/** One bay at different times of day, in six layers from sky to foreground so they can move apart. */
export function SeaScene({ time, id, className, parallax }: SeaSceneProps) {
  const { sky, sun, sunY, far, near, sea, sail, stars } = TIMES[time];
  const gradient = useId();

  return (
    <div id={id} className={cn("scene", className)} data-par={parallax}>
      <Layer>
        <defs>
          <linearGradient id={`${gradient}sky`} x1='0' y1='0' x2='0' y2='1'>
            <stop stopColor={sky[0]} />
            <stop offset='.36' stopColor={sky[1]} />
            <stop offset='.62' stopColor={sky[2]} />
          </linearGradient>
        </defs>
        <rect width='1600' height='1000' fill={`url(#${gradient}sky)`} />
        {stars ? STARS.map((star, index) => <circle key={index} {...star} fill='#f8fafc' />) : null}
      </Layer>
      <Layer>
        <defs>
          <linearGradient id={`${gradient}sun`} x1='0' y1='0' x2='0' y2='1'>
            <stop stopColor={sun[0]} />
            <stop offset='1' stopColor={sun[1]} />
          </linearGradient>
        </defs>
        <circle cx='800' cy={sunY - 60} r='330' fill={sun[1]} opacity='.16' />
        <circle cx='800' cy={sunY - 60} r='215' fill={`url(#${gradient}sun)`} />
      </Layer>
      <Layer>
        <Bird x={560} y={270} scale={0.9} fill={near} />
        <Bird x={640} y={220} scale={0.6} fill={near} />
        <Bird x={1040} y={300} scale={0.7} fill={near} />
        <path
          d='M-20 600Q90 480 240 520 330 440 460 560L520 600ZM1120 600Q1190 520 1300 540 1420 430 1540 520L1640 600Z'
          fill={far}
        />
      </Layer>
      <Layer>
        <Wave y={600} height={7} fill={sea[0]} />
        {GLINTS.map((glint) => (
          <rect key={glint.y} {...glint} rx='4' fill={sun[0]} />
        ))}
        <path d='M-20 690Q60 590 210 600 330 610 400 690Z' fill={near} />
        <Palm x={130} y={610} scale={1.15} fill={near} />
        <Palm x={220} y={612} scale={0.85} fill={near} />
      </Layer>
      <div>
        <Sheet align='xMidYMid slice' drift='a'>
          <Wave y={690} height={16} fill={sea[1]} />
          <Boat x={1090} y={730} scale={1} fill={near} sail={sail} />
        </Sheet>
      </div>
      <div>
        <Sheet align='xMidYMid slice' drift='b'>
          <Wave y={790} height={26} fill={sea[2]} />
        </Sheet>
        <Sheet align='xMidYMid slice' drift='a'>
          <Wave y={875} height={30} fill={sea[3]} />
          <Wave y={950} height={26} fill={sea[4]} />
        </Sheet>
      </div>
    </div>
  );
}
