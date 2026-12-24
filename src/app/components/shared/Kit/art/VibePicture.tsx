import { Fragment, memo, useId, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { landscapeSheets } from "./sheets";
import { vibeArt } from "./vibes";

const Drawing = ({ children }: { children: ReactNode }) => (
  <svg viewBox='0 0 1000 1000' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
    {children}
  </svg>
);

/** A group's landscape as one flat picture, for cards and rows. */
export const VibePicture = memo(function VibePicture({ scheme }: { scheme?: string | null }) {
  const id = useId();
  return (
    <div className='pic'>
      <Drawing>
        {landscapeSheets(vibeArt(scheme), id).map((sheet, index) => (
          <Fragment key={index}>{sheet}</Fragment>
        ))}
      </Drawing>
    </div>
  );
});

interface SceneProps {
  scheme?: string | null;
  /** Opens over whatever is behind it, as a circle growing from the ground. */
  wipe?: boolean;
}

/** The same landscape as four stacked layers, which the hero moves at different speeds. */
export const VibeScene = memo(function VibeScene({ scheme, wipe }: SceneProps) {
  const id = useId();
  return (
    <div className={cn("pic scene", wipe && "wipe")}>
      {landscapeSheets(vibeArt(scheme), id).map((sheet, index) => (
        <div key={index} data-layer={index}>
          <Drawing>{sheet}</Drawing>
        </div>
      ))}
    </div>
  );
});
