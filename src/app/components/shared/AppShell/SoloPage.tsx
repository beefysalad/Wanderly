import type { ReactNode } from "react";
import { TopBar, type Back } from "../Kit/TopBar";
import { AppRoot } from "./AppRoot";
import { PageTransition } from "./PageTransition";

/** A page in the app's style without its navigation, for people who aren't signed in. */
export function SoloPage({ back, right, children }: { back?: Back; right?: ReactNode; children: ReactNode }) {
  return (
    <AppRoot>
      <main className='view solo'>
        <PageTransition>
          <TopBar back={back} right={right} homeHref='/' />
          {children}
        </PageTransition>
      </main>
    </AppRoot>
  );
}
