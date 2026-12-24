import type { Prisma } from "@prisma/client";
import prisma from "@/src/lib/prisma";

/** The trip's group and, among its members, only this person. */
export function findTripWithMembership(tripId: string, userId: string) {
  return prisma.trip.findUnique({
    where: { id: tripId },
    select: { groupId: true, group: { select: { code: true, members: { where: { userId }, select: { role: true } } } } },
  });
}

export async function findTripCover(tx: Prisma.TransactionClient, tripId: string) {
  const trip = await tx.trip.findUnique({ where: { id: tripId }, select: { coverImage: true } });
  return trip?.coverImage ?? null;
}
