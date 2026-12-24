import { Check, Info, LoaderCircle, Pencil, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import type { ToastT } from "sonner";
import { cn } from "@/src/lib/utils";

const STAY_MS = 4000;

const ICONS = { success: Check, info: Pencil, warning: TriangleAlert, error: TriangleAlert, loading: LoaderCircle };

interface IslandRowProps {
  item: ToastT;
  /** How many toasts are waiting, shown on the front row while the island is closed. */
  count: number;
  front: boolean;
  leaving: boolean;
  /** Nothing leaves while someone is reading the list or the page is in the background. */
  paused: boolean;
  onLeave: (id: ToastT["id"]) => void;
  onPress: () => void;
}

const text = (part: ToastT["title"]) => (typeof part === "function" ? part() : part);

export function IslandRow({ item, count, front, leaving, paused, onLeave, onPress }: IslandRowProps) {
  const { id, type, duration = STAY_MS } = item;
  const waits = paused || leaving || type === "loading" || duration === Infinity;

  useEffect(() => {
    if (waits) return;
    const timer = setTimeout(() => onLeave(id), duration);
    return () => clearTimeout(timer);
  }, [waits, id, duration, onLeave]);

  const Icon = ICONS[type as keyof typeof ICONS] ?? Info;
  const description = text(item.description);

  return (
    <div className={cn("isle-row", type, front && "front", leaving && "bye")}>
      <button type='button' disabled={leaving} onClick={onPress}>
        <span className='isle-icon'>
          <Icon className={cn(type === "loading" && "animate-spin")} aria-hidden='true' />
        </span>
        <span className='isle-text'>
          <strong>{text(item.title)}</strong>
          {description ? <small>{description}</small> : null}
        </span>
        {front && count > 1 ? (
          <span className='isle-count' aria-hidden='true'>
            {count}
          </span>
        ) : null}
      </button>
    </div>
  );
}
