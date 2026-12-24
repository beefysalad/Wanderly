import Link from "next/link";
import { cn } from "@/src/lib/utils";
import type { Notification } from "@/src/shared/types";
import { notificationHref, notificationKind, timeAgo } from "../AppShell/notificationMeta";
import { KIND_STYLE } from "../AppShell/notificationStyle";
import { cssVars } from "../Kit/cssVars";

interface AlertRowProps {
  notification: Notification;
  index: number;
  onOpen: (notification: Notification) => void;
}

/** One alert, leading to what it is about when that still exists. */
export function AlertRow({ notification, index, onOpen }: AlertRowProps) {
  const { icon: Icon, color } = KIND_STYLE[notificationKind(notification.type)];
  const href = notificationHref(notification);
  const props = {
    className: cn("arow", !notification.read && "u"),
    style: cssVars({ i: index, c: color }),
    onClick: () => onOpen(notification),
  };
  const content = (
    <>
      <span className='ci'>
        <Icon className='ic' />
      </span>
      <span className='et'>
        <strong>{notification.title}</strong>
        <small>{notification.message}</small>
        <em>{timeAgo(notification.createdAt)}</em>
      </span>
      {notification.read ? null : <span className='vh'>Unread</span>}
    </>
  );

  return href ? (
    <Link href={href} {...props}>
      {content}
    </Link>
  ) : (
    <button type='button' {...props}>
      {content}
    </button>
  );
}
