"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { cn } from "@/src/lib/utils";
import { NAV_ITEMS, activeNavKey, navDirection, showsTabBar, type NavItem } from "./nav";

/** The floating tabs at the foot of the top-level pages on phones, with Add in the middle. */
export function TabBar({ onAdd }: { onAdd: () => void }) {
  const pathname = usePathname() ?? "";
  const active = activeNavKey(pathname) ?? "home";
  const at = NAV_ITEMS.find((item) => item.key === active)?.column ?? 0;

  const tab = ({ key, label, href, icon: Icon }: NavItem) => (
    <Link
      key={key}
      href={href}
      transitionTypes={[navDirection(active, key)]}
      aria-current={active === key ? "page" : undefined}
    >
      <Icon className='ic' />
      {label}
    </Link>
  );

  return (
    <nav className={cn("tabbar", !showsTabBar(pathname) && "off")} aria-label='Main'>
      <span className='blob' style={{ "--at": at } as CSSProperties} />
      {NAV_ITEMS.slice(0, 2).map(tab)}
      <button type='button' className='plus' aria-label='Add something' onClick={onAdd}>
        <Plus className='ic' />
      </button>
      {NAV_ITEMS.slice(2).map(tab)}
    </nav>
  );
}
