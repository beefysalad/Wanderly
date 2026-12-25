import type { Group, Trip } from "@/src/shared/types";

export type TripWithGroup = Trip & { group: Group };

/** A trip whose dates are known; the rest of a trip's dates only make sense for one. */
export type Dated<T extends Trip = Trip> = T & { startDate: string; endDate: string };

export function hasDates<T extends Trip>(trip: T): trip is Dated<T> {
  return !!trip.startDate && !!trip.endDate;
}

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

const startOf = (trip: Dated) => dayStart(trip.startDate);
const endOf = (trip: Dated) => dayStart(trip.endDate);

/** Trips that haven't finished yet (running or still to come), soonest first. Cancelled trips are left out. */
export function upcomingTrips<T extends Trip>(trips: T[], today: Date): Dated<T>[] {
  const from = dayStart(today);
  return trips
    .filter(hasDates)
    .filter((trip) => trip.status !== "cancelled" && endOf(trip) >= from)
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime());
}

export function pastTrips<T extends Trip>(trips: T[], today: Date): Dated<T>[] {
  const from = dayStart(today);
  return trips
    .filter(hasDates)
    .filter((trip) => endOf(trip) < from)
    .sort((a, b) => startOf(b).getTime() - startOf(a).getTime());
}

/** Trips still without dates, newest first. Cancelled trips are left out. */
export function undatedTrips<T extends Trip>(trips: T[]): T[] {
  return trips
    .filter((trip) => trip.status !== "cancelled" && !hasDates(trip))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
  if (!hasDates(trip)) return "No dates yet";
  const now = dayStart(today);
  if (endOf(trip) < now) return howLongAgo(dayDiff(endOf(trip), now));
  if (startOf(trip) <= now) return `Day ${dayDiff(startOf(trip), now) + 1} of ${tripLength(trip)}`;
  const days = dayDiff(now, startOf(trip));
  return days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** How many days a trip has, counting the first and the last. */
export function tripLength(trip: Dated): number {
  return dayDiff(startOf(trip), endOf(trip)) + 1;
}

/** Days until a trip starts; 0 once it has. */
export function daysToGo(trip: Dated, today: Date): number {
  return Math.max(0, dayDiff(today, startOf(trip)));
}

const shortDay = (date: Date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;

const NO_DATES = "Dates to be decided";

/** "Oct 8 to 12" within a month, "Oct 30 to Nov 2" across months, "Oct 8" for a single day. */
export function shortRange(trip: Trip): string {
  if (!hasDates(trip)) return NO_DATES;
  const start = startOf(trip);
  const end = endOf(trip);
  if (dayDiff(start, end) === 0) return shortDay(start);
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  return `${shortDay(start)} to ${sameMonth ? end.getDate() : shortDay(end)}`;
}

/** "Oct 8 to 12", with the year when it's more than about nine months away from today. */
export function fullRange(trip: Trip, today: Date): string {
  if (!hasDates(trip)) return NO_DATES;
  const year = Math.abs(dayDiff(today, startOf(trip))) > 270 ? `, ${endOf(trip).getFullYear()}` : "";
  return `${shortRange(trip)}${year}`;
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}

export interface TripBand {
  trip: TripWithGroup;
  /** Whether this day is the trip's first or last. */
  starts: boolean;
  ends: boolean;
  /** It overlaps a trip of the same colour, so it needs a lighter one to be told apart. */
  lighter: boolean;
}

export interface CalendarCell {
  date: Date;
  isToday: boolean;
  /** The trips on this day, top to bottom. */
  bands: TripBand[];
}

const overlap = (a: Dated, b: Dated) => startOf(a) <= endOf(b) && startOf(b) <= endOf(a);

/** Gives each trip the first free lane, so overlapping trips keep their order from one day to the next. */
function inLanes(trips: Dated<TripWithGroup>[]) {
  const placed: { trip: Dated<TripWithGroup>; lane: number; lighter: boolean }[] = [];
  for (const trip of [...trips].sort((a, b) => startOf(a).getTime() - startOf(b).getTime())) {
    const shared = placed.filter((other) => overlap(other.trip, trip));
    let lane = 0;
    while (shared.some((other) => other.lane === lane)) lane++;
    const lighter = shared.some((other) => !other.lighter && other.trip.group.colorScheme === trip.group.colorScheme);
    placed.push({ trip, lane, lighter });
  }
  return placed.sort((a, b) => a.lane - b.lane);
}

/** The days of a month with the trips on each; `null` pads up to the first weekday (Sunday first). */
export function monthCells(year: number, month: number, trips: TripWithGroup[], today: Date): (CalendarCell | null)[] {
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const placed = inLanes(trips.filter(hasDates));
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: days }, (_, index) => {
      const date = new Date(year, month, index + 1);
      return {
        date,
        isToday: dayDiff(today, date) === 0,
        bands: placed
          .filter(({ trip }) => date >= startOf(trip) && date <= endOf(trip))
          .map(({ trip, lighter }) => ({
            trip,
            starts: dayDiff(startOf(trip), date) === 0,
            ends: dayDiff(date, endOf(trip)) === 0,
            lighter,
          })),
      };
    }),
  ];
}

/** "Siargao, in 12 days" for a group card, or a note when nothing is planned. */
export function nextTripLine(trips: Trip[], today: Date): string {
  const [next] = upcomingTrips(trips, today);
  if (next) return `${next.name}, ${tripWhen(next, today).toLowerCase()}`;
  return trips.length > 0 ? "No trip coming up" : "No trips yet";
}

/** How many days two date inputs span, counting both ends; null while either is empty or they're the wrong way round. */
export function daysBetween(start: string, end: string): number | null {
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  return days > 0 ? days : null;
}
