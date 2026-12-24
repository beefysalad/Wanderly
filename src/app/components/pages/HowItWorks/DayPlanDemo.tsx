"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { prefersStill } from "../../shared/Site/engine/scrollEngine";

const SLOTS = ["6:30 AM", "9:00 AM", "12:30 PM"];
const ROW_STEP = 70;

/** A sample day whose activities can be swapped; the times stay put. */
export function DayPlanDemo() {
  const [plan, setPlan] = useState(["Pickup at the hostel", "Boat to Naked Island", "Lunch at Guyam"]);
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  const move = (from: number) => {
    const to = from === 0 ? 1 : from - 1;
    flushSync(() =>
      setPlan((current) => {
        const next = [...current];
        [next[from], next[to]] = [next[to], next[from]];
        return next;
      }),
    );
    // The button follows the activity, so pressing it again moves the same one.
    rows.current[to]?.querySelector("button")?.focus({ preventScroll: true });
    if (prefersStill()) return;
    const slide = (row: number, offset: number) =>
      rows.current[row]?.animate([{ transform: `translateY(${offset * ROW_STEP}px)` }, { transform: "none" }], {
        duration: 550,
        easing: "cubic-bezier(.16,1,.3,1)",
      });
    slide(to, from - to);
    slide(from, to - from);
  };

  return (
    <div className='mock' aria-live='polite'>
      <h3>Day two</h3>
      {plan.map((activity, index) => (
        <div
          key={SLOTS[index]}
          className='item'
          ref={(el) => {
            rows.current[index] = el;
          }}
        >
          <b>{SLOTS[index]}</b>
          {activity}
          <button
            type='button'
            className='mv'
            onClick={() => move(index)}
            aria-label={`Move ${activity} ${index ? "up" : "down"}`}
          >
            {index ? <ArrowUp strokeWidth={3} /> : <ArrowDown strokeWidth={3} />}
          </button>
        </div>
      ))}
    </div>
  );
}
