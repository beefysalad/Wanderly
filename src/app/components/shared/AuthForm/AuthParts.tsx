"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE, useRevealDistance } from "../Site/motion";

import { FIELD_LABEL, INPUT, SUBMIT_BUTTON } from "../formStyles";

export { FIELD_LABEL, INPUT, SUBMIT_BUTTON };

interface AuthItemProps {
  /** Position in the page's entrance sequence; each item follows the previous one. */
  index: number;
  children: ReactNode;
  className?: string;
  /** Seconds the whole sequence waits before it starts. */
  start?: number;
  /** Seconds between items. */
  step?: number;
  duration?: number;
}

/** Fades and slides up in turn with the rest of the page, so the form builds itself top to bottom. */
export function AuthItem({ index, children, className, start = 0.05, step = 0.055, duration = 0.65 }: AuthItemProps) {
  const y = useRevealDistance(20);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay: start + index * step, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <div role='alert' className='rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200'>
      {children}
    </div>
  );
}
