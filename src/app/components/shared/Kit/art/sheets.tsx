import type { ReactNode } from "react";
import { Boat, Hill, Palm, Pine, Stars, Sun, Tower, Wave } from "./shapes";
import type { VibeArt } from "./vibes";

type Sheets = [far: ReactNode, middle: ReactNode, near: ReactNode];

function sea({ land: [far, water, deep, shore], sun }: VibeArt): Sheets {
  return [
    <>
      <Sun x={640} y={430} r={140} fill={sun} />
      <path
        d='M-200 600Q40 470 190 530 300 440 420 590L460 600ZM700 600Q790 510 890 540 1010 460 1200 600Z'
        fill={far}
      />
    </>,
    <>
      <Wave y={596} height={8} fill={water} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={520 + i * 22}
          y={626 + i * 26}
          width={240 - i * 44}
          height='7'
          rx='4'
          fill={sun}
          opacity={(0.8 - i * 0.13).toFixed(2)}
        />
      ))}
      <Boat x={330} y={730} scale={0.95} fill={shore} sail={sun} />
    </>,
    <>
      <Wave y={760} height={24} fill={deep} />
      <Wave y={880} height={26} fill={shore} />
      <Palm x={880} y={905} scale={1.9} fill={shore} />
      <Palm x={985} y={920} scale={1.4} fill={shore} />
    </>,
  ];
}

const FAR_TOWERS = [[60, 470], [230, 390], [420, 520], [560, 440], [760, 480], [900, 410]];
const MIDDLE_TOWERS = [[-20, 610], [140, 540], [330, 640], [500, 560], [680, 620], [850, 570]];
const NEAR_TOWERS = [[-60, 790], [90, 720], [260, 830], [450, 760], [620, 810], [800, 740], [930, 800]];

function city({ land: [far, middle, near, front], sun, sky }: VibeArt): Sheets {
  return [
    <>
      <Sun x={690} y={400} r={105} fill={sun} />
      {FAR_TOWERS.map(([x, y]) => (
        <Tower key={x} x={x} y={y} width={110} fill={far} />
      ))}
    </>,
    MIDDLE_TOWERS.map(([x, y]) => <Tower key={x} x={x} y={y} width={130} fill={middle} lights={sun} />),
    NEAR_TOWERS.map(([x, y], i) => (
      <Tower key={x} x={x} y={y} width={150} fill={i % 2 ? near : front} lights={sky[2]} />
    )),
  ];
}

const FAR_PINES = [[80, 700], [190, 680], [320, 712], [610, 690], [760, 700], [900, 690]];
const NEAR_PINES = [[30, 960], [170, 990], [820, 970], [960, 1000]];

function hills({ land: [far, middle, near, front], sun, kind }: VibeArt): Sheets {
  const trees = kind === "trees";
  return [
    <>
      <Sun x={660} y={360} r={130} fill={sun} />
      <Hill y={620} height={230} shift={0} fill={far} />
    </>,
    <>
      <Hill y={740} height={190} shift={120} fill={middle} />
      {trees ? FAR_PINES.map(([x, y]) => <Pine key={x} x={x} y={y} scale={0.75} fill={near} />) : null}
    </>,
    kind === "road" ? (
      <>
        <Hill y={860} height={120} shift={40} fill={near} />
        <path d='M420 1100Q520 920 470 840 440 800 500 762L520 762Q486 802 540 844 640 930 700 1100Z' fill={front} />
        <path d='M556 1090Q570 960 520 868' stroke={sun} strokeWidth='7' strokeDasharray='34 26' fill='none' />
      </>
    ) : (
      <>
        <Hill y={880} height={150} shift={20} fill={near} />
        {trees ? (
          NEAR_PINES.map(([x, y]) => <Pine key={x} x={x} y={y} scale={1.7} fill={front} />)
        ) : (
          <>
            <Palm x={860} y={900} scale={1.6} fill={front} />
            <Palm x={150} y={930} scale={1.2} fill={front} />
          </>
        )}
        <Hill y={990} height={60} shift={90} fill={front} />
      </>
    ),
  ];
}

/** The sky and three layers of a vibe's landscape, back to front. `skyId` must be unique on the page. */
export function landscapeSheets(art: VibeArt, skyId: string): ReactNode[] {
  const draw = art.kind === "sea" ? sea : art.kind === "city" ? city : hills;
  return [
    <>
      <defs>
        <linearGradient id={skyId} x1='0' y1='0' x2='0' y2='1'>
          <stop stopColor={art.sky[0]} />
          <stop offset='.42' stopColor={art.sky[1]} />
          <stop offset='.68' stopColor={art.sky[2]} />
        </linearGradient>
      </defs>
      <rect x='-200' width='1400' height='1100' fill={`url(#${skyId})`} />
      {art.kind === "city" ? <Stars /> : null}
    </>,
    ...draw(art),
  ];
}
