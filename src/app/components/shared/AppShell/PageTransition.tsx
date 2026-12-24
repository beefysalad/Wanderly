import { ViewTransition, type ReactNode } from "react";

/** Slides a page out one way and the next one in from the other; back links go the opposite way. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-back": "app-in-l", default: "app-in-r" }}
      exit={{ "nav-back": "app-out-r", default: "app-out-l" }}
      default='none'
    >
      <div className='page'>{children}</div>
    </ViewTransition>
  );
}
