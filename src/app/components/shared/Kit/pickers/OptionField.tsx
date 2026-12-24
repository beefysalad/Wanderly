"use client";

import { Check, ChevronDown } from "lucide-react";
import { PickerField, type PickerProps } from "./PickerField";

export interface Option {
  value: string;
  label: string;
}

/** One choice from a list, in place of the browser's dropdown. */
export function OptionField({ value = "", onChange, options, ...field }: PickerProps & { options: Option[] }) {
  return (
    <PickerField
      {...field}
      shown={options.find((option) => option.value === value)?.label}
      placeholder='Choose one'
      icon={ChevronDown}
    >
      {(close) => (
        <div className='opts'>
          {options.map((option) => (
            <button
              key={option.value}
              type='button'
              className='mi'
              data-start={option.value === value || undefined}
              aria-pressed={option.value === value}
              onClick={() => {
                onChange(option.value);
                close();
              }}
            >
              <span>{option.label}</span>
              {option.value === value ? <Check className='ic' /> : null}
            </button>
          ))}
        </div>
      )}
    </PickerField>
  );
}
