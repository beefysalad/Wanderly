import prisma from "@/src/lib/prisma";
import type { Prisma, TripStatus } from "@prisma/client";

const TRIP_DETAIL_INCLUDE = {
  activities: true,
  creator: { select: { id: true, name: true, email: true } },
} satisfies Prisma.TripInclude;

export function findTripById(tripId: string) {
  return prisma.trip.findUnique({
    where: { id: tripId },
    select: { id: true, groupId: true, name: true, createdById: true, startDate: true, endDate: true },
  });
}

export interface CreateTripRow {
  groupId: string;
  createdById: string;
  name: string;
  startDate: Date;
  endDate: Date;
  location: string | null;
  status: TripStatus;
}

export function createTripRow(data: CreateTripRow) {
  return prisma.trip.create({ data, include: TRIP_DETAIL_INCLUDE });
}

export interface UpdateTripRow {
  name?: string;
  startDate?: Date;
  endDate?: Date;
  location?: string | null;
  status?: TripStatus;
}

export function updateTripRow(tripId: string, data: UpdateTripRow) {
  return prisma.trip.update({
    where: { id: tripId },
    data,
    include: TRIP_DETAIL_INCLUDE,
  });
}

/** The QR codes on a trip's expenses, which are deleted with it. */
export async function listTripImages(tripId: string): Promise<string[]> {
  const expenses = await prisma.expense.findMany({
    where: { tripId, qrImage: { not: null } },
    select: { qrImage: true },
  });
  return expenses.flatMap(({ qrImage }) => qrImage ?? []);
}

export function deleteTripRow(tripId: string) {
  return prisma.trip.delete({ where: { id: tripId } });
}
