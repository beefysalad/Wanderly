"use client";

import { useRef } from "react";
import { prefersStill } from "./engine/scrollEngine";

interface ChipRowProps<T extends string> {
  label: string;
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
}

/** Pick one of a few. Swipes sideways on phones and brings the choice to the middle. */
export function ChipRow<T extends string>({ label, options, selected, onSelect }: ChipRowProps<T>) {
  const row = useRef<HTMLDivElement>(null);

  const select = (option: T, chip: HTMLButtonElement) => {
    onSelect(option);
    const el = row.current;
    if (!el) return;
    el.scrollTo({
      left: chip.offsetLeft - el.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2,
      behavior: prefersStill() ? "auto" : "smooth",
    });
  };

  return (
    <div className='chips' role='group' aria-label={label} ref={row}>
      {options.map((option) => (
        <button
          key={option}
          type='button'
          aria-pressed={option === selected}
          onClick={(event) => select(option, event.currentTarget)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
