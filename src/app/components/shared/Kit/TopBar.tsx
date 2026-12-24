"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { addPainters } from "../Site/engine/scrollEngine";
import { SunbirdMark } from "../Site/SiteLogo";

export interface Back {
  href: string;
  /** Shown once the page scrolls, usually the thing's own name. */
  crumb: string;
}

interface TopBarProps {
  back?: Back;
  /** Lies over the hero below it until that has scrolled away. */
  over?: boolean;
  right?: ReactNode;
  homeHref?: string;
}

/** Back button or logo on the left, actions on the right; turns solid once the page scrolls. */
export function TopBar({ back, over, right, homeHref = "/dashboard" }: TopBarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let solidFrom = 70;
    return addPainters([
      {
        measure: () => {
          // The hero, or a wrapper that starts with it.
          const next = over ? bar.nextElementSibling : null;
          const hero = next?.querySelector<HTMLElement>(":scope > .hero") ?? (next as HTMLElement | null);
          solidFrom = hero ? hero.offsetHeight - 110 : 70;
        },
        paint: (y) => {
          bar.classList.toggle("on", y > solidFrom);
        },
      },
    ]);
  }, [over]);

  return (
    <div ref={ref} className={cn("top", over && "over")}>
      {back ? (
        <>
          <Link className='rnd' href={back.href} transitionTypes={["nav-back"]} aria-label='Back'>
            <ArrowLeft className='ic' />
          </Link>
          <span className='crumb'>{back.crumb}</span>
        </>
      ) : (
        <>
          <Link className='logo' href={homeHref}>
            <span className='mark'>
              <SunbirdMark />
            </span>
            Wanderly
          </Link>
          <span className='crumb' />
        </>
      )}
      {right}
    </div>
  );
}
