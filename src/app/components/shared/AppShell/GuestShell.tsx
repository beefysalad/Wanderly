import { Eye } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { BtnLink } from "../Kit/Button";
import { TopBar } from "../Kit/TopBar";
import type { AppShellProps } from "./AppShell";
import { AppRoot } from "./AppRoot";
import { PageTransition } from "./PageTransition";

interface GuestShellProps extends Omit<AppShellProps, "dock"> {
  /** The group being peeked at. Missing while it loads or when it isn't found. */
  group?: { name: string } | null;
}

/** The same pages for someone peeking in with a group code: no navigation, and a bar saying it is read-only. */
export function GuestShell({ children, group, back, right, hero, below, bodyClass }: GuestShellProps) {
  return (
    <AppRoot>
      <main className='view solo'>
        <PageTransition>
          <div className='gbar'>
            <span>
              <Eye className='ic' />
              Guest view{group ? ` of ${group.name}` : ""}. You can look, not edit.
            </span>
            <BtnLink href='/register' small>
              Start free
            </BtnLink>
          </div>
          <TopBar back={back} over={!!hero} right={right} homeHref='/' />
          {hero}
          {below}
          <div className={cn("body", bodyClass)}>{children}</div>
        </PageTransition>
      </main>
    </AppRoot>
  );
}
