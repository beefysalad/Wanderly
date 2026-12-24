"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/src/lib/utils";
import { vibeArt } from "../../shared/Kit/art/vibes";
import { cssVars } from "../../shared/Kit/cssVars";
import { WeekdayLetters } from "../../shared/Cards/WeekdayLetters";
import { monthCells, monthLabel, type TripWithGroup } from "../../shared/tripDates";

/** A month where each trip is a band in its group's colour; tap a day to open the trip. */
export function TripCalendar({ trips, today }: { trips: TripWithGroup[]; today: Date }) {
  const [shown, setShown] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const shift = (months: number) =>
    setShown((month) => new Date(month.getFullYear(), month.getMonth() + months, 1));

  return (
    <div>
      <div className='calhead'>
        <h2 aria-live='polite'>{monthLabel(shown.getFullYear(), shown.getMonth())}</h2>
        <div>
          <button type='button' className='rnd' aria-label='Previous month' onClick={() => shift(-1)}>
            <ChevronLeft className='ic' />
          </button>
          <button type='button' className='rnd' aria-label='Next month' onClick={() => shift(1)}>
            <ChevronRight className='ic' />
          </button>
        </div>
      </div>
      <WeekdayLetters />
      <div className='days'>
        {monthCells(shown.getFullYear(), shown.getMonth(), trips, today).map((cell, index) => {
          if (!cell) return <i key={index} />;
          const { date, trip, starts, ends, isToday } = cell;
          if (!trip) {
            return (
              <span key={index} className={cn(isToday && "now")}>
                {date.getDate()}
              </span>
            );
          }
          return (
            <Link
              key={index}
              className={cn("on", isToday && "now", starts && "a", ends && "z")}
              style={cssVars({ c: vibeArt(trip.group.colorScheme).color })}
              href={`/group/${trip.groupId}/trip/${trip.id}`}
              aria-label={`${trip.name}, ${date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`}
            >
              {date.getDate()}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
