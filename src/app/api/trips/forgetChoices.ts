import type { Prisma } from "@prisma/client";
import { lockTrips } from "./lockTrip";
import { tripStarted } from "./tripClock";

/**
 * Removes someone's answers and votes from the trips that haven't started, as they no longer have a
 * say in them. Trips that have keep theirs, so a recap doesn't lose someone who went.
 *
 * Call it once their memberships are deleted: that waits for a vote being saved, which holds one.
 */
export async function forgetUpcomingChoices(
  tx: Prisma.TransactionClient,
  userId: string,
  tripIds: string[],
  now = new Date(),
) {
  await lockTrips(tx, tripIds);
  const trips = await tx.trip.findMany({ where: { id: { in: tripIds } }, select: { id: true, startDate: true } });
  const upcoming = { in: trips.filter((trip) => !tripStarted(trip.startDate, now)).map(({ id }) => id) };
  await tx.tripAnswer.deleteMany({ where: { userId, tripId: upcoming } });
  await tx.tripIdeaVote.deleteMany({ where: { userId, idea: { tripId: upcoming } } });
}
