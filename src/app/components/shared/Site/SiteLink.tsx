"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, type ComponentProps } from "react";
import { coverThen, type Point } from "./engine/pageTransition";
import { sweepsTo } from "./nav";

type SiteLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/** A link between public pages: the amber sweep grows from where it was tapped. */
export function SiteLink({ href, onClick, ...props }: SiteLinkProps) {
  const pathname = usePathname();
  const router = useRouter();
  const tapped = useRef<Point | null>(null);

  return (
    <Link
      {...props}
      href={href}
      onClick={(event) => {
        // Keyboard activation reports 0,0; the sweep then starts from the centre.
        tapped.current = event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : null;
        onClick?.(event);
      }}
      onNavigate={(event) => {
        if (!sweepsTo(pathname, href)) return;
        event.preventDefault();
        coverThen(tapped.current, () => router.push(href));
      }}
    />
  );
}
