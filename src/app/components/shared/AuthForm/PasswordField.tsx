"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

interface PasswordFieldProps {
  label?: string;
  registration: UseFormRegisterReturn;
  autoComplete: string;
  placeholder?: string;
  error?: string;
  /** Sits opposite the label (e.g. "Forgot?"). */
  action?: ReactNode;
  style?: CSSProperties;
}

export function PasswordField({ label = "Password", registration, autoComplete, placeholder, error, action, style }: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className='field' style={style}>
      <div className='field-top'>
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className='pw'>
        <input
          {...registration}
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
        />
        <button
          type='button'
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {error ? <span className='err'>{error}</span> : null}
    </div>
  );
}
