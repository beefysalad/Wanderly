"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { prefersStill } from "../Site/engine/scrollEngine";
import { menuPlace } from "./menuPlace";

const EXIT_MS = 260;
const CLOSE_AFTER_PX = 90;

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  /** What a screen reader calls the sheet. */
  label: string;
  /** Keeps it open while something is being saved. */
  busy?: boolean;
  /** The id of the button that opens it. On laptops the sheet is then a small menu beside that button. */
  anchor?: string;
  children: ReactNode;
}

/** Puts a menu beside its button. The stylesheet only uses the numbers on laptops. */
function placeBeside(dialog: HTMLElement, anchor: string) {
  const button = document.getElementById(anchor)?.getBoundingClientRect();
  if (!button) return;
  dialog.style.setProperty("--field", `${button.width}px`);
  const { left, top } = menuPlace(
    button,
    { width: dialog.offsetWidth, height: dialog.offsetHeight },
    { width: document.documentElement.clientWidth, height: window.innerHeight },
  );
  dialog.style.setProperty("--left", `${left}px`);
  dialog.style.setProperty("--top", `${top}px`);
}

/** A panel from the foot of the screen (centred on laptops). Drag its handle down, tap outside or press Esc to close. */
export function BottomSheet({ open, onClose, label, busy = false, anchor, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const dragFrom = useRef<number | null>(null);
  const [mounted, setMounted] = useState(open);

  // Before paint, so a menu never shows in the wrong place first.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      dialog.classList.remove("bye");
      setMounted(true);
      if (!dialog.open) dialog.showModal();
      if (anchor) placeBeside(dialog, anchor);
      // Focus starts on what the sheet marks: a picker's chosen value, or its main button.
      dialog.querySelector<HTMLElement>("[data-start]")?.focus();
      return;
    }
    if (!dialog.open) return;
    dialog.classList.add("bye");
    const timer = setTimeout(
      () => {
        dialog.classList.remove("bye");
        dialog.style.transform = "";
        dialog.close();
        setMounted(false);
      },
      prefersStill() ? 0 : EXIT_MS,
    );
    return () => clearTimeout(timer);
  }, [open, anchor]);

  const requestClose = () => {
    if (!busy) onClose();
  };

  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) requestClose();
  };

  const drag = (event: PointerEvent) => {
    if (dragFrom.current === null || !ref.current) return;
    ref.current.style.transform = `translateY(${Math.max(0, event.clientY - dragFrom.current)}px)`;
  };

  const drop = (event: PointerEvent) => {
    if (dragFrom.current === null || !ref.current) return;
    const moved = event.clientY - dragFrom.current;
    dragFrom.current = null;
    if (moved > CLOSE_AFTER_PX && !busy) onClose();
    else ref.current.style.transform = "";
  };

  return (
    <dialog
      ref={ref}
      className={cn("sheet", anchor && "menu")}
      aria-label={label}
      onCancel={(event) => {
        // Closing a file chooser inside the sheet sends the same event up here.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        requestClose();
      }}
      onClick={closeOnBackdrop}
    >
      <div
        className='knob'
        onPointerDown={(event) => {
          dragFrom.current = event.clientY;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <i />
      </div>
      {open || mounted ? children : null}
    </dialog>
  );
}
