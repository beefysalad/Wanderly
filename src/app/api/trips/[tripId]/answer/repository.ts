import type { Prisma, TripAnswerValue } from "@prisma/client";

export async function findAnswer(tx: Prisma.TransactionClient, tripId: string, userId: string) {
  const row = await tx.tripAnswer.findUnique({ where: { tripId_userId: { tripId, userId } }, select: { answer: true } });
  return row?.answer ?? null;
}

export function saveAnswer(tx: Prisma.TransactionClient, tripId: string, userId: string, answer: TripAnswerValue) {
  return tx.tripAnswer.upsert({
    where: { tripId_userId: { tripId, userId } },
    create: { tripId, userId, answer },
    update: { answer },
  });
}
