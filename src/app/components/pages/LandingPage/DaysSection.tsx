import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { Boat, Palm, Sheet, Wave } from "../../shared/Site/art/shapes";
import { stagger } from "../../shared/Site/stagger";

interface Day {
  name: string;
  title: string;
  plan: [time: string, what: string][];
  tone: string;
  picture: ReactNode;
}

const DAYS: Day[] = [
  {
    name: "Land",
    title: "Drop the bags",
    plan: [
      ["1:10 PM", "Van from the airport"],
      ["3:00 PM", "Check in at the hostel"],
      ["6:00 PM", "Sunset at Cloud 9"],
    ],
    tone: "d1",
    picture: (
      <Sheet>
        <circle cx='760' cy='860' r='430' fill='#f97316' />
        <path d='M-20 1000Q300 780 760 850 1200 900 1620 760V1000Z' fill='#7c2d12' />
        <Palm x={660} y={900} scale={2.3} fill='#c2410c' />
        <Palm x={880} y={890} scale={1.5} fill='#c2410c' />
        <Palm x={1540} y={850} scale={1.9} fill='#c2410c' />
        <path d='M-20 1000Q500 880 1620 940V1000Z' fill='#160c02' />
      </Sheet>
    ),
  },
  {
    name: "Sail",
    title: "Island hopping",
    plan: [
      ["6:30 AM", "Pickup at the hostel"],
      ["9:00 AM", "Boat to Naked Island"],
      ["12:30 PM", "Lunch at Guyam"],
    ],
    tone: "d2",
    picture: (
      <>
        <Sheet>
          <circle cx='1180' cy='250' r='130' fill='#fbbf24' />
        </Sheet>
        <Sheet drift='a'>
          <Wave y={700} height={18} fill='#1d4ed8' />
          <Boat x={560} y={760} scale={2.1} fill='#020617' sail='#fbbf24' />
        </Sheet>
        <Sheet drift='b'>
          <Wave y={810} height={28} fill='#172554' />
          <Wave y={910} height={26} fill='#020617' />
        </Sheet>
      </>
    ),
  },
  {
    name: "Surf",
    title: "First wave, first wipeout",
    plan: [
      ["7:00 AM", "Lesson at Jacking Horse"],
      ["11:00 AM", "Scooters to Pacifico"],
      ["7:30 PM", "Boodle fight dinner"],
    ],
    tone: "d3",
    picture: (
      <Sheet>
        <path
          d='M-20 1000V640Q240 300 640 420 860 500 780 660 690 560 560 640 470 720 620 830 900 900 1620 780V1000Z'
          fill='#1d4ed8'
        />
        <path d='M-20 1000V760Q220 480 520 560 400 660 480 800 640 930 1620 860V1000Z' fill='#020617' />
        <ellipse cx='880' cy='690' rx='38' ry='190' transform='rotate(62 880 690)' fill='#fbbf24' />
        <path d='M718 775L1042 605' stroke='#160c02' strokeWidth='7' />
      </Sheet>
    ),
  },
  {
    name: "Rest",
    title: "One last swim",
    plan: [
      ["8:00 AM", "Sugba Lagoon"],
      ["1:00 PM", "Settle the tab"],
      ["4:45 PM", "Flight home"],
    ],
    tone: "d4",
    picture: (
      <>
        <Sheet>
          <circle cx='520' cy='620' r='300' fill='#f97316' />
          <path d='M-20 720Q200 520 420 640 640 480 900 660 1200 520 1620 700V1000H-20Z' fill='#1e1b3a' />
        </Sheet>
        <Sheet drift='a'>
          <Wave y={780} height={14} fill='#0f172a' />
        </Sheet>
        <Sheet drift='b'>
          <Wave y={890} height={20} fill='#020617' />
        </Sheet>
      </>
    ),
  },
];

/** Four days of a sample trip: scrolling down rides sideways through them, phones swipe instead. */
export function DaysSection() {
  return (
    <section id='days'>
      <div className='stage' role='region' tabIndex={0} aria-label='Four days of a sample trip'>
        <div className='track' id='track'>
          {DAYS.map((day) => (
            <article key={day.name} className={cn("day", day.tone)}>
              <div className='pic'>
                <div>{day.picture}</div>
              </div>
              <h2>{day.name}</h2>
              <div className='plan'>
                <h3>{day.title}</h3>
                {day.plan.map(([time, what]) => (
                  <div key={time} className='item'>
                    <b>{time}</b>
                    {what}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
      {DAYS.map((day, index) => (
        <i key={day.name} className='snap' style={stagger(index)} />
      ))}
    </section>
  );
}
