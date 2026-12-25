"use client";

import { Link2, Receipt, Ticket, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useGroups } from "@/src/hooks/useGroups";
import { useNow } from "@/src/hooks/useNow";
import { cn } from "@/src/lib/utils";
import { BottomSheet } from "../Kit/BottomSheet";
import { allTrips, hasDates, undatedTrips, upcomingTrips, type TripWithGroup } from "../tripDates";

interface Choice {
  href: string;
  title: string;
  note: string;
  icon: LucideIcon;
  tone: string;
}

/** What Add offers: an expense or activity for the next trip, a new group, or joining one. */
export function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = useGroups();
  const now = useNow();
  const trip = useMemo<TripWithGroup | undefined>(() => {
    const trips = allTrips(data?.groups ?? []);
    return upcomingTrips(trips, now)[0] ?? undatedTrips(trips)[0];
  }, [data, now]);

  const choices: Choice[] = [
    ...(trip
      ? [
          {
            href: `/group/${trip.groupId}/expenses/add?tripId=${trip.id}`,
            title: "Expense",
            note: `to ${trip.name}`,
            icon: Receipt,
            tone: "f-orange",
          },
        ]
      : []),
    // An activity needs a day to go on.
    ...(trip && hasDates(trip)
      ? [
          {
            href: `/group/${trip.groupId}/trip/${trip.id}/activities/add`,
            title: "Activity",
            note: `to ${trip.name}`,
            icon: Ticket,
            tone: "f-blue",
          },
        ]
      : []),
    { href: "/group/create", title: "Group", note: "for new people", icon: Users, tone: "f-amber" },
    { href: "/group/join", title: "Join", note: "with a code", icon: Link2, tone: "f-paper" },
  ];

  return (
    <BottomSheet open={open} onClose={onClose} label='Add something' anchor='add-menu'>
      <h2>Add something</h2>
      <div className='adds'>
        {choices.map(({ href, title, note, icon: Icon, tone }) => (
          <Link key={href} href={href} className={cn("field", tone)} onClick={onClose}>
            <b className='sm'>{title}</b>
            <small>{note}</small>
            <Icon className='ic' />
          </Link>
        ))}
      </div>
    </BottomSheet>
  );
}
