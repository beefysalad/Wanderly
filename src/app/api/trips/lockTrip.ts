import { Prisma } from "@prisma/client";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";
import prisma from "@/src/lib/prisma";
import { isWriteConflictError } from "@/src/lib/prisma-errors";
import type { StoredStatus } from "@/src/shared/types";

/** A trip as it is once nobody else can change it. */
export interface LockedTrip {
  id: string;
  groupId: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  status: StoredStatus;
  groupOwnerId: string;
}

const MAX_TRIES = 3;

/** Runs a transaction again when Postgres picked it to end a deadlock. It must do nothing but database work. */
export async function withDeadlockRetry<T>(work: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await work();
    } catch (error) {
      if (!isWriteConflictError(error) || attempt === MAX_TRIES) throw error;
    }
  }
}

/** Locks trips until the transaction ends, always in id order so two of these can't wait on each other. */
export async function lockTrips(tx: Prisma.TransactionClient, tripIds: string[]): Promise<void> {
  if (tripIds.length === 0) return;
  await tx.$queryRaw`SELECT "id" FROM "Trip" WHERE "id" IN (${Prisma.join(tripIds)}) ORDER BY "id" FOR UPDATE`;
}

/**
 * Makes writes that depend on a trip's dates, status or members take turns. `work` gets the trip as it
 * is under the lock: check against that one, not one read earlier.
 *
 * Locks are always taken in the same order, memberships, then trips, then what belongs to them, so
 * that someone leaving waits for the vote they are casting. Live updates and notices go out afterwards.
 */
export async function withTripLock<T>(
  tripId: string,
  userId: string,
  work: (tx: Prisma.TransactionClient, trip: LockedTrip) => Promise<T>,
): Promise<T> {
  // A trip never moves to another group, so this can be read before the locks.
  const found = await prisma.trip.findUnique({ where: { id: tripId }, select: { groupId: true } });
  if (!found) throw new NotFoundError("Trip not found");

  return withDeadlockRetry(() =>
    prisma.$transaction(async (tx) => {
      const members = await tx.$queryRaw<unknown[]>`
        SELECT "userId" FROM "GroupMember" WHERE "groupId" = ${found.groupId} AND "userId" = ${userId} FOR SHARE`;
      if (members.length === 0) throw new ForbiddenError("User does not have access to this trip");

      const locked = await tx.$queryRaw<unknown[]>`SELECT "id" FROM "Trip" WHERE "id" = ${tripId} FOR UPDATE`;
      if (locked.length === 0) throw new NotFoundError("Trip not found");

      const { group, ...trip } = await tx.trip.findUniqueOrThrow({
        where: { id: tripId },
        select: {
          id: true,
          groupId: true,
          name: true,
          startDate: true,
          endDate: true,
          status: true,
          group: { select: { createdById: true } },
        },
      });
      // The version before this one may still write "ongoing" while a release is under way.
      const status = trip.status === "ongoing" ? "finalized" : trip.status;
      return work(tx, { ...trip, status, groupOwnerId: group.createdById });
    }),
  );
}
