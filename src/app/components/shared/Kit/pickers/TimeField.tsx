"use client";

import { Clock, Minus, Plus } from "lucide-react";
import { formatTime12Hour } from "@/src/lib/utils/time";
import { Btn } from "../Button";
import { PickerField, type PickerProps } from "./PickerField";
import { splitTime, stepTime, withTimePart, type Period } from "./timeParts";

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 12 }, (_, index) => index * 5);
const PERIODS: Period[] = ["AM", "PM"];

/** A time of day, as "19:30": tap the hour and minutes, or step a minute at a time for a flight at 7:13. */
export function TimeField({ value = "", onChange, ...field }: PickerProps) {
  const time = splitTime(value);

  return (
    <PickerField {...field} shown={time ? formatTime12Hour(value) : undefined} placeholder='Any time' icon={Clock}>
      {(close) => (
        <div className='ptime'>
          <div className='now'>
            <button
              type='button'
              className='rnd'
              aria-label='One minute earlier'
              disabled={!time}
              onClick={() => onChange(stepTime(value, -1))}
            >
              <Minus className='ic' />
            </button>
            <strong aria-live='polite'>{time ? formatTime12Hour(value) : "Any time"}</strong>
            <button
              type='button'
              className='rnd'
              aria-label='One minute later'
              disabled={!time}
              onClick={() => onChange(stepTime(value, 1))}
            >
              <Plus className='ic' />
            </button>
          </div>
          <div className='halves' role='group' aria-label='Morning or afternoon'>
            {PERIODS.map((period) => (
              <button
                key={period}
                type='button'
                aria-pressed={time?.period === period}
                onClick={() => onChange(withTimePart(value, { period }))}
              >
                {period}
              </button>
            ))}
          </div>
          <span className='cap'>Hour</span>
          <div className='nums' role='group' aria-label='Hour'>
            {HOURS.map((hour, index) => (
              <button
                key={hour}
                type='button'
                data-start={(time ? time.hour === hour : index === 0) || undefined}
                aria-pressed={time?.hour === hour}
                onClick={() => onChange(withTimePart(value, { hour }))}
              >
                {hour}
              </button>
            ))}
          </div>
          <span className='cap'>Minutes</span>
          <div className='nums' role='group' aria-label='Minutes'>
            {MINUTES.map((minute) => (
              <button
                key={minute}
                type='button'
                aria-pressed={time?.minute === minute}
                onClick={() => onChange(withTimePart(value, { minute }))}
              >
                {String(minute).padStart(2, "0")}
              </button>
            ))}
          </div>
          <div className='row end'>
            <Btn
              small
              tone='line'
              disabled={!time}
              onClick={() => {
                onChange("");
                close();
              }}
            >
              Clear
            </Btn>
            <Btn small onClick={close}>
              Done
            </Btn>
          </div>
        </div>
      )}
    </PickerField>
  );
}
