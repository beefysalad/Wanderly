"use client";

import type { LucideIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { CoverScene } from "./art/GroupPicture";
import { cssVars } from "./cssVars";
import { useHeroMotion } from "./heroMotion";
import { MorphTarget } from "./MorphPicture";

interface HeroProps {
  scheme?: string | null;
  /** A photo to show instead of the landscape. */
  cover?: string | null;
  /** Names the picture for the page transition, e.g. "trip-<id>". */
  morphId?: string;
  className?: string;
  children: ReactNode;
}

/** A landscape or cover photo filling the top of the page, with text at its foot. */
export function Hero({ scheme, cover, morphId, className, children }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  useHeroMotion(ref);
  const scene = <CoverScene scheme={scheme} cover={cover} />;

  return (
    <section ref={ref} className={cn("hero", className)}>
      {morphId ? <MorphTarget id={morphId}>{scene}</MorphTarget> : scene}
      <div className='shade' />
      <div className='htxt'>{children}</div>
    </section>
  );
}

interface SlabProps {
  color: string;
  icon: LucideIcon;
  /** Light text, for the few dark colours. */
  light?: boolean;
  children: ReactNode;
}

/** The flat coloured top of an activity or expense page, with an oversized icon. */
export function Slab({ color, icon: Icon, light, children }: SlabProps) {
  const ref = useRef<HTMLElement>(null);
  useHeroMotion(ref);

  return (
    <section ref={ref} className='slab' data-ink={light ? "l" : "d"} style={cssVars({ c: color })}>
      <span className='mega'>
        <Icon className='ic' />
      </span>
      <div className='htxt'>{children}</div>
    </section>
  );
}
