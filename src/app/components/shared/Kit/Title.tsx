import type { ReactNode } from "react";
import { cssVars } from "./cssVars";

/** Words that rise into place one after another. */
export function RisingWords({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      <span className='w'>
        <i style={cssVars({ i: index })}>{word}</i>
      </span>{" "}
    </span>
  ));
}

/** The big heading of a page without a hero, with room for buttons beside it. */
export function Title({ children, actions }: { children: string; actions?: ReactNode }) {
  return (
    <div className='ttl'>
      <h1 aria-label={children}>
        <RisingWords text={children} />
      </h1>
      {actions}
    </div>
  );
}
