"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/src/lib/utils";
import { WeekdayLetters } from "../../Cards/WeekdayLetters";
import { monthLabel } from "../../tripDates";
import { dayForKey, dayValue, monthGrid, parseDay } from "./calendarGrid";
import { PickerField, type PickerProps } from "./PickerField";

interface MonthProps {
  value: string;
  min?: string;
  onPick: (value: string) => void;
}

/** One month to choose a day from. Arrow keys move between days, over the edges of the month too. */
function Month({ value, min = "", onPick }: MonthProps) {
  const today = dayValue(new Date());
  const start = value || (min > today ? min : today);
  const [shown, setShown] = useState(() => {
    const date = parseDay(start) ?? new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [target, setTarget] = useState<string | null>(null);
  const days = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (target) days.current?.querySelector<HTMLElement>(`[data-day="${target}"]`)?.focus();
  }, [target]);

  const shift = (months: number) => setShown(new Date(shown.getFullYear(), shown.getMonth() + months, 1));

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const from = (event.target as HTMLElement).dataset.day;
    const next = from ? dayForKey(from, event.key, min) : null;
    const date = next ? parseDay(next) : null;
    if (!next || !date) return;
    event.preventDefault();
    setShown(new Date(date.getFullYear(), date.getMonth(), 1));
    setTarget(next);
  };

  return (
    <div className='pcal'>
      <div className='calhead'>
        <strong aria-live='polite'>{monthLabel(shown.getFullYear(), shown.getMonth())}</strong>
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
      <div className='days' ref={days} onKeyDown={onKeyDown}>
        {monthGrid(shown.getFullYear(), shown.getMonth()).map((day, index) =>
          day ? (
            <button
              key={day}
              type='button'
              data-day={day}
              data-start={day === start || undefined}
              className={cn(day === today && "today", value && day >= min && day < value && min && "in")}
              aria-pressed={day === value}
              aria-label={parseDay(day)?.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
              disabled={day < min}
              onClick={() => onPick(day)}
            >
              {Number(day.slice(8))}
            </button>
          ) : (
            <i key={`blank-${index}`} />
          ),
        )}
      </div>
    </div>
  );
}

interface DateFieldProps extends PickerProps {
  /** The first day that can be chosen; days from it up to the chosen one are tinted. */
  min?: string;
}

/** A day, as "2026-12-24". */
export function DateField({ value = "", onChange, min, ...field }: DateFieldProps) {
  const shown = parseDay(value)?.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <PickerField {...field} shown={shown} placeholder='Pick a day' icon={Calendar}>
      {(close) => (
        <Month
          value={value}
          min={min}
          onPick={(day) => {
            onChange(day);
            close();
          }}
        />
      )}
    </PickerField>
  );
}
