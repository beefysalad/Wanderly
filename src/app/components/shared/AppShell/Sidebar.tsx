"use client";

import { Bell, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { useGroups } from "@/src/hooks/useGroups";
import { useUnreadCount } from "@/src/hooks/useNotifications";
import { VibePicture } from "../Kit/art/VibePicture";
import { SunbirdMark } from "../Site/SiteLogo";
import { UserAvatar } from "../UserAvatar";
import { newestFirst } from "./groupOrder";
import { NAV_ITEMS, activeGroupId, activeNavKey, navDirection } from "./nav";
import { useShellUser } from "./useShellUser";

/** The navigation on laptops: pages, alerts, Add, your groups, and you. */
export function Sidebar({ onAdd }: { onAdd: () => void }) {
  const pathname = usePathname() ?? "";
  const active = activeNavKey(pathname);
  const openGroupId = activeGroupId(pathname);
  const { data } = useGroups();
  const unread = useUnreadCount().data?.count ?? 0;
  const user = useShellUser();
  const groups = useMemo(() => newestFirst(data?.groups ?? []), [data]);

  return (
    <aside className='side'>
      <Link className='logo' href='/dashboard'>
        <span className='mark'>
          <SunbirdMark />
        </span>
        Wanderly
      </Link>
      <nav className='nav' aria-label='Main'>
        {NAV_ITEMS.map(({ key, label, href, icon: Icon }) => (
          <Link
            key={key}
            href={href}
            transitionTypes={[navDirection(active, key)]}
            aria-current={active === key && !openGroupId ? "page" : undefined}
          >
            <Icon className='ic' />
            {label}
          </Link>
        ))}
        <Link href='/notifications' aria-current={pathname.startsWith("/notifications") ? "page" : undefined}>
          <Bell className='ic' />
          Alerts{unread > 0 ? ` (${unread})` : ""}
        </Link>
      </nav>
      <button id='add-menu' type='button' className='new' aria-haspopup='dialog' onClick={onAdd}>
        <span>
          <Plus className='ic' />
        </span>
        Add
      </button>
      {groups.length > 0 ? <h3>Your groups</h3> : null}
      <div className='mine'>
        {groups.map((group) => (
          <Link key={group.id} href={`/group/${group.id}`} aria-current={openGroupId === group.id ? "page" : undefined}>
            <span className='sw2'>
              <VibePicture scheme={group.colorScheme} />
            </span>
            <span className='gn'>{group.name}</span>
          </Link>
        ))}
      </div>
      <Link className='me' href='/profile'>
        <UserAvatar name={user.name} colorKey={user.email} imageUrl={user.imageUrl} />
        <span className='gn'>{user.name}</span>
      </Link>
    </aside>
  );
}
