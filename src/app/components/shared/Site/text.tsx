import type { ReactNode } from "react";
import { stagger } from "./stagger";

/** Headline whose words rise into place one after another. Read out as one sentence. */
export function RisingTitle({ children }: { children: string }) {
  return (
    <h1 aria-label={children}>
      {children.split(" ").map((word, index) => (
        <span key={index}>
          <span className='w' aria-hidden='true' style={stagger(index)}>
            <i>{word}</i>
          </span>{" "}
        </span>
      ))}
    </h1>
  );
}

/** Paragraph that lights up word by word as it is scrolled past. */
export function LitText({ children }: { children: string }) {
  return (
    <p data-light>
      {children.split(" ").map((word, index) => (
        <span key={index}>{word} </span>
      ))}
    </p>
  );
}

/** Section title revealed from behind an edge. The inner span is what gets clipped, so the title stays observable. */
export function MaskTitle({ children }: { children: ReactNode }) {
  return (
    <h2 data-in='mask'>
      <span className='m'>{children}</span>
    </h2>
  );
}
