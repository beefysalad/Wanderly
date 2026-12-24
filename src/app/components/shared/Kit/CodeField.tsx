"use client";

import type { ComponentProps } from "react";
import { CODE_LENGTH, cleanCode } from "../groupCode";

interface CodeFieldProps extends Pick<ComponentProps<"input">, "ref" | "autoFocus"> {
  value: string;
  onChange: (code: string) => void;
}

/** Six cells for a group code, drawn over one real input so typing, pasting and autofill all just work. */
export function CodeField({ value, onChange, ...input }: CodeFieldProps) {
  return (
    <label className='codein'>
      <span className='vh'>Group code</span>
      <input
        value={value}
        // No maxLength: it would cut a pasted "7XK 2QD" before the space is removed.
        onChange={(event) => onChange(cleanCode(event.target.value))}
        autoComplete='off'
        autoCapitalize='characters'
        spellCheck={false}
        {...input}
      />
      <span className='cells' aria-hidden='true'>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <i key={index}>{value[index] ?? ""}</i>
        ))}
      </span>
    </label>
  );
}
