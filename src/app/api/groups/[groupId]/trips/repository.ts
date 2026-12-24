import prisma from "@/src/lib/prisma";
import type { Prisma, TripStatus } from "@prisma/client";
import { TRIP_ANSWERS } from "../../repository";

const TRIP_DETAIL_INCLUDE = {
  activities: true,
  answers: TRIP_ANSWERS,
  creator: { select: { id: true, name: true, email: true } },
} satisfies Prisma.TripInclude;

export function findTripById(tripId: string) {
  return prisma.trip.findUnique({
    where: { id: tripId },
    select: { id: true, groupId: true, name: true, createdById: true },
  });
}

export interface CreateTripRow {
  groupId: string;
  createdById: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  location: string | null;
  status: TripStatus;
}

export function createTripRow(data: CreateTripRow) {
  return prisma.trip.create({ data, include: TRIP_DETAIL_INCLUDE });
}

export interface UpdateTripRow {
  name?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  location?: string | null;
  status?: TripStatus;
}

export function updateTripRow(tripId: string, data: UpdateTripRow, tx: Prisma.TransactionClient = prisma) {
  return tx.trip.update({
    where: { id: tripId },
    data,
    include: TRIP_DETAIL_INCLUDE,
  });
}

export function countTripActivities(tripId: string, tx: Prisma.TransactionClient = prisma) {
  return tx.activity.count({ where: { tripId } });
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
