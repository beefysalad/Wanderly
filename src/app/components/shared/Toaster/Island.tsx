"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { toast, type ToastT } from "sonner";
import { cn } from "@/src/lib/utils";
import { IslandRow } from "./IslandRow";
import { usePageHidden } from "./usePageHidden";

/** How long a row takes to fold away. Matches the transition in `toaster.css`. */
const FOLD_MS = 350;

const isMouse = (event: PointerEvent) => event.pointerType === "mouse";

/** One capsule with the newest toast and a count. Hovering, tapping or tabbing to it opens the whole list. */
export function Island({ toasts }: { toasts: ToastT[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const [leaving, setLeaving] = useState<ToastT["id"][]>([]);
  const pageHidden = usePageHidden();

  const open = hovered || held;
  const staying = toasts.filter(({ id }) => !leaving.includes(id));

  const leave = useCallback((id: ToastT["id"]) => {
    setLeaving((ids) => [...ids, id]);
    setTimeout(() => toast.dismiss(id), FOLD_MS);
  }, []);

  // A tap anywhere else closes the list again.
  useEffect(() => {
    if (!held) return;
    const close = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setHeld(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [held]);

  return (
    <div
      ref={ref}
      className={cn("island", open && "open", staying.length === 0 && "gone")}
      onPointerEnter={(event) => isMouse(event) && setHovered(true)}
      onPointerLeave={(event) => isMouse(event) && setHovered(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
    >
      {toasts.map((item) => (
        <IslandRow
          key={item.id}
          item={item}
          count={staying.length}
          front={item.id === staying[0]?.id}
          leaving={leaving.includes(item.id)}
          paused={open || pageHidden}
          onLeave={leave}
          onPress={() => (open ? leave(item.id) : setHeld(true))}
        />
      ))}
    </div>
  );
}
