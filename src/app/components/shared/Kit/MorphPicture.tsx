"use client";

import Link from "next/link";
import { ViewTransition, type ComponentProps, type ReactNode } from "react";
import { setTapped, useIsTapped } from "./morph";

/** Wraps the picture at the top of a page, so the one that was tapped to get here grows into it. */
export function MorphTarget({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`art-${id}`} share='app-morph' default='none'>
      {children}
    </ViewTransition>
  );
}

interface MorphLinkProps extends ComponentProps<typeof Link> {
  /** The `MorphTarget` id on the page it opens. */
  to: string;
  /** Which list or card this is in; the same target can be linked from several places on one page. */
  from: string;
  picture: ReactNode;
}

/** A card whose picture becomes the hero of the page it opens, and shrinks back on the way out. */
export function MorphLink({ to, from, picture, children, onClick, ...props }: MorphLinkProps) {
  const key = `${from}:${to}`;
  const tapped = useIsTapped(key);

  return (
    <Link
      {...props}
      onClick={(event) => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setTapped(key);
        onClick?.(event);
      }}
    >
      {tapped ? <MorphTarget id={to}>{picture}</MorphTarget> : picture}
      {children}
    </Link>
  );
}
