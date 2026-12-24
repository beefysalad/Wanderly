"use client";

import type { LucideIcon } from "lucide-react";
import { cssVars } from "./cssVars";
import { FieldError } from "./Field";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  color?: string;
  /** Shown faintly after the label. */
  count?: number;
}

interface ChipsProps<T extends string> {
  options: ChipOption<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
}

/** A row of pills where one is chosen, for filters and short lists of options. */
export function Chips<T extends string>({ options, value, onChange }: ChipsProps<T>) {
  return (
    <div className='chips'>
      {options.map(({ value: option, label, icon: Icon, color, count }) => (
        <button
          key={option}
          type='button'
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          style={cssVars({ c: color })}
        >
          {Icon ? <Icon className='ic' /> : null}
          {label}
          {count === undefined ? null : <i>{count}</i>}
        </button>
      ))}
    </div>
  );
}

interface ChipFieldProps<T extends string> extends ChipsProps<T> {
  label: string;
  index?: number;
  error?: string;
}

/** The same pills as a form field. */
export function ChipField<T extends string>({ label, index = 0, error, ...chips }: ChipFieldProps<T>) {
  return (
    <fieldset className='fl' style={cssVars({ i: index })}>
      <legend>{label}</legend>
      <Chips {...chips} />
      <FieldError message={error} />
    </fieldset>
  );
}
