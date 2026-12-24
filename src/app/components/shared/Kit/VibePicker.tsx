"use client";

import { cn } from "@/src/lib/utils";
import { VIBES, type ColorScheme } from "@/src/lib/utils/groupColors";
import { VibePicture } from "./art/VibePicture";

interface VibePickerProps {
  value: string;
  onChange: (scheme: ColorScheme) => void;
  /** Inside a sheet, where the row doesn't run to the edges of the screen. */
  compact?: boolean;
}

/** The ten vibes as small landscapes to choose from. */
export function VibePicker({ value, onChange, compact }: VibePickerProps) {
  return (
    <div className={cn("vibes", compact && "sm")}>
      {Object.values(VIBES).map(({ colorScheme, name }) => (
        <button
          key={colorScheme}
          type='button'
          aria-pressed={value === colorScheme}
          onClick={() => onChange(colorScheme)}
        >
          <VibePicture scheme={colorScheme} />
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}
