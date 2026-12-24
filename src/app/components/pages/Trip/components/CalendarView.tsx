import { cn } from "@/src/lib/utils";
import type { Activity } from "@/src/shared/types";
import { WeekdayLetters } from "../../../shared/Cards/WeekdayLetters";
import { vibeArt } from "../../../shared/Kit/art/vibes";
import { cssVars } from "../../../shared/Kit/cssVars";
import { monthGrids, tripDays } from "../tripView";

interface CalendarViewProps {
  startDate: Date;
  endDate: Date;
  activities: Activity[];
  scheme?: string;
  /** Called with the trip day (0-based) that was tapped, to open it in the Day tab. */
  onPickDay: (tripDay: number) => void;
}

/** A month for every month the trip touches, with the trip as a band showing how many plans each day has. */
export function CalendarView({ startDate, endDate, activities, scheme, onPickDay }: CalendarViewProps) {
  const lastDay = tripDays(startDate, endDate).length - 1;
  const color = vibeArt(scheme).color;

  return (
    <div className='tcal'>
      {monthGrids(startDate, endDate, activities).map((grid) => (
        <div key={grid.label}>
          <h2>{grid.label}</h2>
          <WeekdayLetters />
          <div className='days'>
            {grid.cells.map(({ day, tripDay, count }, index) => {
              if (day === null) return <i key={index} />;
              if (tripDay === null) return <span key={index}>{day}</span>;
              return (
                <button
                  key={index}
                  type='button'
                  className={cn("on", tripDay === 0 && "a", tripDay === lastDay && "z")}
                  style={cssVars({ c: color })}
                  aria-label={`${grid.label.split(" ")[0]} ${day}, ${count} ${count === 1 ? "plan" : "plans"}`}
                  onClick={() => onPickDay(tripDay)}
                >
                  {day}
                  <small>{count || "Free"}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className='mute'>The small number is how many plans that day has. Tap a day to open it.</p>
    </div>
  );
}
