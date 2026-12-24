"use client";

import { useSonner } from "sonner";
import { Island } from "./Island";
import "./toaster.css";

/** Shows every Sonner `toast`. Sonner only keeps the list; the island draws it, instead of Sonner's own cards. */
export function Toaster() {
  const { toasts } = useSonner();

  return (
    <section className='toaster' aria-label='Notifications' aria-live='polite'>
      {toasts.length > 0 ? <Island toasts={toasts} /> : null}
    </section>
  );
}
