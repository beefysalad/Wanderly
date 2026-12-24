"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { cssVars } from "./cssVars";

interface Shell {
  label: ReactNode;
  /** Place in the form's entrance. */
  index?: number;
  error?: string;
  hint?: ReactNode;
}

function FieldShell({ label, index = 0, error, hint, children }: Shell & { children: ReactNode }) {
  return (
    <label className='fl' style={cssVars({ i: index })}>
      <span>{label}</span>
      {children}
      {hint ? <small className='note'>{hint}</small> : null}
      <FieldError message={error} />
    </label>
  );
}

/** What is wrong with a field; it shakes when it appears. */
export function FieldError({ message }: { message?: string | null }) {
  return message ? (
    <span key={message} className='err shake' role='alert'>
      {message}
    </span>
  ) : null;
}

/** A labelled text, date or time input. */
export function Field({ label, index, error, hint, ...input }: Shell & ComponentProps<"input">) {
  return (
    <FieldShell label={label} index={index} error={error} hint={hint}>
      <input autoComplete='off' aria-invalid={!!error} {...input} />
    </FieldShell>
  );
}

export function SelectField({ label, index, error, hint, children, ...select }: Shell & ComponentProps<"select">) {
  return (
    <FieldShell label={label} index={index} error={error} hint={hint}>
      <select aria-invalid={!!error} {...select}>
        {children}
      </select>
    </FieldShell>
  );
}

export function TextField({ label, index, error, hint, ...area }: Shell & ComponentProps<"textarea">) {
  return (
    <FieldShell label={label} index={index} error={error} hint={hint}>
      <textarea rows={3} aria-invalid={!!error} {...area} />
    </FieldShell>
  );
}

interface AmountFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

/** The peso amount, as big as the page allows. */
export function AmountField({ label, error, ...input }: AmountFieldProps) {
  return (
    <label className='amt'>
      <span>{label}</span>
      <span className='ab'>
        <i>₱</i>
        <input inputMode='decimal' placeholder='0' autoComplete='off' aria-invalid={!!error} {...input} />
      </span>
      <FieldError message={error} />
    </label>
  );
}

/** The buttons at the foot of a form. */
export function FormDock({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("dock in", className)}>{children}</div>;
}
