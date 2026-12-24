import { ValidationError } from "@/src/lib/errors";
import type { StoredStatus } from "@/src/shared/types";

/*
 * A trip's days are stored as UTC midnights and the server doesn't know where anyone is, so a day
 * begins here when it begins in the first time zone (UTC+14) and ends when it's over in the last (UTC-12).
 */
const HOUR = 3_600_000;

/** The first day has begun somewhere. From then on, what people answered is kept when they leave. */
export function tripStarted(startDate: Date | null, now: Date): boolean {
  return !!startDate && now.getTime() >= startDate.getTime() - 14 * HOUR;
}

/** The last day is over everywhere. */
export function tripEnded(endDate: Date | null, now: Date): boolean {
  return !!endDate && now.getTime() >= endDate.getTime() + 36 * HOUR;
}

/** Answers, ideas and votes are only for a trip that is still going to happen, or happening. */
export function assertTripOpen(trip: { status: StoredStatus; endDate: Date | null }, now = new Date()) {
  if (trip.status === "cancelled") throw new ValidationError("This trip is cancelled");
  if (tripEnded(trip.endDate, now)) throw new ValidationError("This trip is over");
}
