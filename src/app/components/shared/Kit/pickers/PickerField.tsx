"use client";

import type { LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode, type Ref } from "react";
import { cn } from "@/src/lib/utils";
import { BottomSheet } from "../BottomSheet";
import { cssVars } from "../cssVars";
import { FieldError } from "../Field";

/** What every picker takes; spread a react-hook-form `field` into it. */
export interface PickerProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
  /** Place in the form's entrance. */
  index?: number;
  error?: string;
}

interface PickerFieldProps extends Omit<PickerProps, "value" | "onChange"> {
  /** What is chosen, in words. */
  shown?: string;
  placeholder: string;
  icon: LucideIcon;
  /** What opens: a sheet on phones, a small panel beside the field on laptops. */
  children: (close: () => void) => ReactNode;
}

/** Looks like the other fields, but opens the app's own picker in place of the browser's. */
export function PickerField({
  label,
  shown,
  placeholder,
  icon: Icon,
  index = 0,
  error,
  onBlur,
  ref,
  children,
}: PickerFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    onBlur?.();
  };

  return (
    <div className='fl' style={cssVars({ i: index })}>
      <span id={`${id}-label`}>{label}</span>
      <button
        ref={ref}
        id={id}
        type='button'
        className={cn("pick", !shown && "none", error && "bad")}
        aria-haspopup='dialog'
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => setOpen(true)}
      >
        <span>{shown || placeholder}</span>
        <Icon className='ic' />
      </button>
      <FieldError message={error} />
      <BottomSheet open={open} onClose={close} label={label} anchor={id}>
        <h2>{label}</h2>
        {children(close)}
      </BottomSheet>
    </div>
  );
}
