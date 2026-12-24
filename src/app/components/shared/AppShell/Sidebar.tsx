"use client";

import { Bell, PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { useGroups } from "@/src/hooks/useGroups";
import { useUnreadCount } from "@/src/hooks/useNotifications";
import { GroupPicture } from "../Kit/art/GroupPicture";
import { SunbirdMark } from "../Site/SiteLogo";
import { AccountMenu } from "./AccountMenu";
import { newestFirst } from "./groupOrder";
import { NAV_ITEMS, activeGroupId, activeNavKey, navDirection } from "./nav";

interface SidebarProps {
  /** Folded down to its icons. */
  slim: boolean;
  onToggle: () => void;
  onAdd: () => void;
}

/** The navigation on laptops: pages, alerts, Add, your groups, and you. */
export function Sidebar({ slim, onToggle, onAdd }: SidebarProps) {
  const pathname = usePathname() ?? "";
  const active = activeNavKey(pathname);
  const openGroupId = activeGroupId(pathname);
  const { data } = useGroups();
  const unread = useUnreadCount().data?.count ?? 0;
  const groups = useMemo(() => newestFirst(data?.groups ?? []), [data]);

  const alerts = `Alerts${unread > 0 ? ` (${unread})` : ""}`;
  const toggleLabel = slim ? "Expand sidebar" : "Collapse sidebar";
  const ToggleIcon = slim ? PanelLeftOpen : PanelLeftClose;
  /** Names an icon on hover once its words are gone. */
  const tip = (label: string) => (slim ? label : undefined);

  return (
    <aside id='sidebar' className='side'>
      <div className='sidetop'>
        <Link className='logo' href='/dashboard'>
          <span className='mark'>
            <SunbirdMark />
          </span>
          <span className='lb'>Wanderly</span>
        </Link>
        <button
          type='button'
          className='fold'
          aria-label={toggleLabel}
          aria-expanded={!slim}
          aria-controls='sidebar'
          title={toggleLabel}
          onClick={onToggle}
        >
          <ToggleIcon className='ic' />
        </button>
      </div>
      <nav className='nav' aria-label='Main'>
        {NAV_ITEMS.map(({ key, label, href, icon: Icon }) => (
          <Link
            key={key}
            href={href}
            title={tip(label)}
            transitionTypes={[navDirection(active, key)]}
            aria-current={active === key && !openGroupId ? "page" : undefined}
          >
            <Icon className='ic' />
            <span className='lb'>{label}</span>
          </Link>
        ))}
        <Link
          href='/notifications'
          title={tip(alerts)}
          aria-current={pathname.startsWith("/notifications") ? "page" : undefined}
        >
          <Bell className='ic' />
          <span className='lb'>{alerts}</span>
          {unread > 0 ? <i className='unread' /> : null}
        </Link>
      </nav>
      <button
        id='add-menu'
        type='button'
        className='new'
        title={tip("Add")}
        aria-haspopup='dialog'
        onClick={onAdd}
      >
        <span className='plus'>
          <Plus className='ic' />
        </span>
        <span className='lb'>Add</span>
      </button>
      {groups.length > 0 ? <h3>Your groups</h3> : null}
      <div className='mine'>
        {groups.map((group) => (
          <Link
            key={group.id}
            href={`/group/${group.id}`}
            title={tip(group.name)}
            aria-current={openGroupId === group.id ? "page" : undefined}
          >
            <span className='sw2'>
              <GroupPicture group={group} />
            </span>
            <span className='gn'>{group.name}</span>
          </Link>
        ))}
      </div>
      <AccountMenu />
    </aside>
  );
}
