import type { Group, Trip } from "@/src/shared/types";

export type TripWithGroup = Trip & { group: Group };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Local midnight of a date (trip dates arrive as ISO strings). */
export function dayStart(value: Date | string): Date {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whole days from a to b (negative when b is earlier). */
export function dayDiff(a: Date, b: Date): number {
  return Math.round((dayStart(b).getTime() - dayStart(a).getTime()) / 864e5);
}

export function allTrips(groups: Group[]): TripWithGroup[] {
  return groups.flatMap((group) => (group.trips ?? []).map((trip) => ({ ...trip, group })));
}

const startOf = (trip: Trip) => dayStart(trip.startDate);
const endOf = (trip: Trip) => dayStart(trip.endDate);

/** Trips that haven't finished yet (running or still to come), soonest first. Cancelled trips are left out. */
export function upcomingTrips(trips: TripWithGroup[], today: Date): TripWithGroup[] {
  const from = dayStart(today);
  return trips
    .filter((trip) => trip.status !== "cancelled" && endOf(trip) >= from)
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime());
}

export function pastTrips(trips: TripWithGroup[], today: Date): TripWithGroup[] {
  const from = dayStart(today);
  return trips
    .filter((trip) => endOf(trip) < from)
    .sort((a, b) => startOf(b).getTime() - startOf(a).getTime());
}

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

function howLongAgo(days: number): string {
  if (days < 7) return `${count(days, "day")} ago`;
  if (days < 60) return `${count(Math.round(days / 7), "week")} ago`;
  if (days < 365) return `${count(Math.round(days / 30), "month")} ago`;
  return `${count(Math.floor(days / 365), "year")} ago`;
}

/** "In 12 days", "Tomorrow", "Day 2 of 5" while it runs, then "3 weeks ago". */
export function tripWhen(trip: Trip, today: Date): string {
  const now = dayStart(today);
  if (endOf(trip) < now) return howLongAgo(dayDiff(endOf(trip), now));
  if (startOf(trip) <= now) return `Day ${dayDiff(startOf(trip), now) + 1} of ${tripLength(trip)}`;
  const days = dayDiff(now, startOf(trip));
  return days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** How many days a trip has, counting the first and the last. */
export function tripLength(trip: Trip): number {
  return dayDiff(startOf(trip), endOf(trip)) + 1;
}

/** Days until a trip starts; 0 once it has. */
export function daysToGo(trip: Trip, today: Date): number {
  return Math.max(0, dayDiff(today, startOf(trip)));
}

const shortDay = (date: Date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;

/** "Oct 8 to 12" within a month, "Oct 30 to Nov 2" across months, "Oct 8" for a single day. */
export function shortRange(trip: Trip): string {
  const start = startOf(trip);
  const end = endOf(trip);
  if (dayDiff(start, end) === 0) return shortDay(start);
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  return `${shortDay(start)} to ${sameMonth ? end.getDate() : shortDay(end)}`;
}

/** "Oct 8 to 12", with the year when it's more than about nine months away from today. */
export function fullRange(trip: Trip, today: Date): string {
  const year = Math.abs(dayDiff(today, startOf(trip))) > 270 ? `, ${endOf(trip).getFullYear()}` : "";
  return `${shortRange(trip)}${year}`;
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}

export interface CalendarCell {
  date: Date;
  isToday: boolean;
  /** The first trip covering this day, and whether the day is its first or last. */
  trip?: TripWithGroup;
  starts: boolean;
  ends: boolean;
}

/** The days of a month with the trip that covers each; `null` pads up to the first weekday (Sunday first). */
export function monthCells(year: number, month: number, trips: TripWithGroup[], today: Date): (CalendarCell | null)[] {
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: days }, (_, index) => {
      const date = new Date(year, month, index + 1);
      const trip = trips.find((candidate) => date >= startOf(candidate) && date <= endOf(candidate));
      return {
        date,
        isToday: dayDiff(today, date) === 0,
        trip,
        starts: !!trip && dayDiff(startOf(trip), date) === 0,
        ends: !!trip && dayDiff(date, endOf(trip)) === 0,
      };
    }),
  ];
}

/** "Siargao, in 12 days" for a group card, or a note when nothing is planned. */
export function nextTripLine(trips: Trip[], today: Date): string {
  const next = trips
    .filter((trip) => trip.status !== "cancelled" && endOf(trip) >= dayStart(today))
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime())[0];
  if (next) return `${next.name}, ${tripWhen(next, today).toLowerCase()}`;
  return trips.length > 0 ? "No trip coming up" : "No trips yet";
}

/** How many days two date inputs span, counting both ends; null while either is empty or they're the wrong way round. */
export function daysBetween(start: string, end: string): number | null {
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  return days > 0 ? days : null;
}
