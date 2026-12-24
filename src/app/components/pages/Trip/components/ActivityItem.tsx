"use client";

import { ArrowRight, Check, MapPin } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import type { Activity } from "@/src/shared/types";
import { cssVars } from "../../../shared/Kit/cssVars";
import { activityKind } from "../activityKind";
import { activityTime, mapsSearchUrl } from "../tripView";

/** The round tick beside an activity, green once it's done. Read-only viewers can't press it. */
export function TickButton({ activity, onToggle }: { activity: Activity; onToggle?: (id: string) => void }) {
  return (
    <button
      type='button'
      className='tk0'
      disabled={!onToggle}
      aria-pressed={!!activity.done}
      aria-label={`${activity.title} done`}
      onClick={() => onToggle?.(activity.id)}
    >
      <Check className='ic' />
    </button>
  );
}

interface ActivityItemProps extends ComponentProps<"li"> {
  activity: Activity;
  index: number;
  href: string;
  /** Its time clashes with another activity that day. */
  overlaps: boolean;
  /** What stands before the text: a tick, or a handle to drag it by. */
  lead: ReactNode;
}

/** One activity in a day: when, what, where, and what kind it is. */
export function ActivityItem({ activity, index, href, overlaps, lead, className, style, ...props }: ActivityItemProps) {
  const { icon: Icon, color, light } = activityKind(activity);
  const { pickupLocation, dropoffLocation, location, notes } = activity;
  const hasRoute = pickupLocation || dropoffLocation;

  return (
    <li
      className={cn("act", activity.done && "done", className)}
      data-id={activity.id}
      style={{ ...cssVars({ i: index, c: color }), ...style }}
      {...props}
    >
      {lead}
      <div>
        <Link href={href}>
          <time>{activityTime(activity) ?? "Any time"}</time>
          <strong>{activity.title}</strong>
          {hasRoute ? (
            <small className='way'>
              {pickupLocation}
              {pickupLocation && dropoffLocation ? <ArrowRight className='ic' /> : null}
              {dropoffLocation}
            </small>
          ) : null}
          {!hasRoute && !location && notes ? <small className='clip'>{notes}</small> : null}
        </Link>
        {location ? (
          <a
            className='place'
            href={mapsSearchUrl(location)}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={`Open ${location} in Google Maps`}
          >
            <small>
              <MapPin className='ic' />
              {location}
            </small>
          </a>
        ) : null}
        {overlaps ? <mark>Overlaps</mark> : null}
      </div>
      <span className={cn("ty", light && "lt")}>
        <Icon className='ic' />
      </span>
    </li>
  );
}
