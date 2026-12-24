"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/src/lib/utils";
import { addPainters } from "./engine/scrollEngine";
import { clamp } from "./engine/scrollMath";
import { HEADER_LINKS, MENU_LINKS } from "./nav";
import { SiteLink } from "./SiteLink";
import { SiteLogo } from "./SiteLogo";
import { stagger } from "./stagger";

const SHRINK_AFTER = 60;

/** Scroll progress bar, the header that shrinks into a pill, and the full-screen phone menu. */
export function SiteChrome() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(
    () =>
      addPainters([
        {
          paint(y, { height }) {
            const distance = Math.max(document.body.scrollHeight - height, 1);
            if (bar.current) bar.current.style.transform = `scaleX(${clamp(y / distance)})`;
            setScrolled(y > SHRINK_AFTER);
          },
        },
      ]),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={cn("chrome", open && "menu")}>
      <div id='bar' ref={bar} />
      <header className={cn((pathname !== "/" || scrolled) && "small")}>
        <SiteLogo onClick={close} />
        <nav aria-label='Main'>
          {HEADER_LINKS.map((link) => (
            <SiteLink
              key={link.href}
              href={link.href}
              className='sec'
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </SiteLink>
          ))}
          <SiteLink href='/login' className='log'>
            Login
          </SiteLink>
          <SiteLink href='/register' className='btn sun' onClick={close}>
            Start free
          </SiteLink>
          <button
            type='button'
            id='burger'
            aria-label='Menu'
            aria-expanded={open}
            aria-controls='menu'
            onClick={() => setOpen((current) => !current)}
          >
            <i />
            <i />
          </button>
        </nav>
      </header>
      <div id='menu' inert={!open}>
        {MENU_LINKS.map((link, index) => (
          <SiteLink key={link.href} href={link.href} onClick={close} style={stagger(index)}>
            {link.label}
          </SiteLink>
        ))}
        <div className='row'>
          <SiteLink href='/login' className='btn' onClick={close}>
            Login
          </SiteLink>
          <SiteLink href='/register' className='btn' onClick={close}>
            Start free
          </SiteLink>
        </div>
      </div>
    </div>
  );
}
