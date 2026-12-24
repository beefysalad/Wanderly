import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { TopBar, type Back } from "../Kit/TopBar";
import { AlertsBell } from "./AlertsBell";
import { PageTransition } from "./PageTransition";

export interface AppShellProps {
  children?: ReactNode;
  /** Back target and the name shown beside it once the page scrolls. Top-level pages leave it out and get the bell. */
  back?: Back;
  /** The page's own button at the top right, e.g. its actions. */
  right?: ReactNode;
  /** A `Hero` or `Slab` that the top bar lies over. */
  hero?: ReactNode;
  /** Sits between the hero and the body, full width (the trip tabs). */
  below?: ReactNode;
  /** A bar of buttons fixed to the foot of the screen. */
  dock?: ReactNode;
  bodyClass?: string;
}

/** A signed-in page: top bar, optional hero and body. The navigation around it lives in `AppFrame`. */
export function AppShell({ children, back, right, hero, below, dock, bodyClass }: AppShellProps) {
  return (
    <PageTransition>
      <TopBar back={back} over={!!hero} right={right ?? (back ? null : <AlertsBell />)} />
      {hero}
      {below}
      <div className={cn("body", bodyClass)}>{children}</div>
      {dock ? <div className='dock'>{dock}</div> : null}
    </PageTransition>
  );
}
