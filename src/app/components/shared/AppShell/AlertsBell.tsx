"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useUnreadCount } from "@/src/hooks/useNotifications";

/** The bell on the top-level pages, with how many alerts are unread. */
export function AlertsBell() {
  const unread = useUnreadCount().data?.count ?? 0;

  return (
    <Link className='rnd' href='/notifications' aria-label={`Alerts, ${unread} unread`}>
      <Bell className='ic' />
      {unread > 0 ? <b className='dot'>{unread > 99 ? "99+" : unread}</b> : null}
    </Link>
  );
}
