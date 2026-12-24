"use client";

import { BottomSheet } from "./BottomSheet";
import { Btn } from "./Button";

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  body: string;
  /** The button that goes through with it, e.g. "Delete trip". */
  confirmLabel: string;
  /** Shown on that button while it runs. */
  busyLabel?: string;
  cancelLabel?: string;
  tone?: "red" | "sun";
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before something that can't be undone. */
export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  busyLabel = "Deleting…",
  cancelLabel = "Keep it",
  tone = "red",
  busy = false,
  onConfirm,
  onClose,
}: ConfirmSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} label={title} busy={busy}>
      <h2>{title}</h2>
      <p className='lead'>{body}</p>
      <div className='row end'>
        <Btn tone='line' onClick={onClose} disabled={busy}>
          {cancelLabel}
        </Btn>
        <Btn tone={tone} onClick={onConfirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </Btn>
      </div>
    </BottomSheet>
  );
}
