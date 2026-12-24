import type { ReactNode } from "react";
import { Bird, Boat, Palm, Wave } from "./shapes";

/** Wide screens have room beside the text, so the subject of the picture moves right there. */
const Subject = ({ children }: { children: ReactNode }) => <g className='shift'>{children}</g>;

/** Back-to-front layers of each opening picture. */
const SCENES = {
  sail: [
    <Subject key='sun'>
      <circle cx='960' cy='690' r='170' fill='#fbbf24' />
    </Subject>,
    <g key='boat'>
      <Wave y={790} height={16} fill='#1e3a8a' drift='a' />
      <Subject>
        <Boat x={700} y={830} scale={1.25} fill='#020617' sail='#f8fafc' />
      </Subject>
    </g>,
    <g key='sea'>
      <Wave y={880} height={24} fill='#172554' drift='b' />
      <Wave y={950} height={20} fill='#020617' drift='a' />
    </g>,
  ],
  palms: [
    <Subject key='sun'>
      <circle cx='840' cy='860' r='260' fill='#fbbf24' />
    </Subject>,
    <Subject key='island'>
      <path d='M300 1000Q700 800 1300 1000Z' fill='#7c2d12' />
      <Palm x={700} y={900} scale={1.7} fill='#160c02' />
      <Palm x={860} y={890} scale={1.25} fill='#160c02' />
    </Subject>,
    <Wave key='sea' y={945} height={20} fill='#020617' drift='a' />,
  ],
  surf: [
    <Subject key='wave'>
      <path
        d='M300 1000Q480 640 780 700 960 750 900 850 840 780 760 830 700 880 800 940L1500 1000Z'
        fill='#1d4ed8'
      />
    </Subject>,
    <Subject key='shadow'>
      <path d='M250 1000Q460 740 700 790 620 860 690 940L1600 1000Z' fill='#020617' />
    </Subject>,
    <Wave key='sea' y={955} height={16} fill='#020617' drift='a' />,
  ],
  birds: [
    <Subject key='sun'>
      <circle cx='800' cy='900' r='250' fill='#f97316' />
    </Subject>,
    <Subject key='birds'>
      <Bird x={640} y={600} scale={1.6} fill='#fbbf24' />
      <Bird x={900} y={530} scale={1.1} fill='#fbbf24' />
      <Bird x={1020} y={640} scale={0.8} fill='#fbbf24' />
    </Subject>,
    <g key='sea'>
      <Wave y={900} height={20} fill='#1e1b3a' drift='a' />
      <Wave y={960} height={18} fill='#020617' drift='b' />
    </g>,
  ],
  sun: [
    <Subject key='sun'>
      <circle cx='800' cy='900' r='270' fill='#fbbf24' />
    </Subject>,
    <Wave key='far' y={850} height={18} fill='#f97316' drift='b' />,
    <g key='sea'>
      <Wave y={910} height={22} fill='#1d4ed8' drift='a' />
      <Wave y={965} height={14} fill='#020617' drift='b' />
    </g>,
  ],
  dawn: [
    <Subject key='sun'>
      <circle cx='860' cy='830' r='215' fill='#f97316' />
      <circle cx='860' cy='830' r='160' fill='#fde68a' />
    </Subject>,
    <g key='boat'>
      <path d='M-120 860Q90 640 300 760 420 700 560 860ZM1240 860Q1420 690 1720 860Z' fill='#c2410c' />
      <Wave y={815} height={12} fill='#f59e0b' drift='a' />
      <Subject>
        <Boat x={880} y={850} scale={0.9} fill='#7c2d12' sail='#fffbeb' />
      </Subject>
    </g>,
    <g key='sea'>
      <Wave y={890} height={22} fill='#c2410c' drift='b' />
      <Wave y={955} height={18} fill='#020617' drift='a' />
    </g>,
  ],
};

export type HeroScene = keyof typeof SCENES;

export function HeroArt({ scene }: { scene: HeroScene }) {
  return (
    <div className='art'>
      {SCENES[scene].map((layer, index) => (
        <div key={index} data-par={0.4 + index * 0.5}>
          <svg viewBox='0 0 1600 1000' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
            {layer}
          </svg>
        </div>
      ))}
    </div>
  );
}
