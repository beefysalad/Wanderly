import type { Prisma } from "@prisma/client";
import prisma from "@/src/lib/prisma";

const IDEA_INCLUDE = {
  creator: { select: { name: true, email: true } },
  activity: { select: { id: true, date: true } },
  votes: { select: { userId: true } },
} satisfies Prisma.TripIdeaInclude;

export type IdeaRow = Prisma.TripIdeaGetPayload<{ include: typeof IDEA_INCLUDE }>;

export function listIdeas(tripId: string) {
  return prisma.tripIdea.findMany({ where: { tripId }, include: IDEA_INCLUDE });
}

export function findIdea(tx: Prisma.TransactionClient, ideaId: string) {
  return tx.tripIdea.findUnique({
    where: { id: ideaId },
    select: { id: true, tripId: true, title: true, createdById: true, activityId: true },
  });
}

/** Adds an idea with its author's vote. */
export function createIdea(
  tx: Prisma.TransactionClient,
  { createdById, ...data }: { tripId: string; title: string; createdById: string },
) {
  return tx.tripIdea.create({
    data: { ...data, createdById, votes: { create: { userId: createdById } } },
    select: { id: true },
  });
}

export function linkIdea(tx: Prisma.TransactionClient, ideaId: string, activityId: string) {
  return tx.tripIdea.update({ where: { id: ideaId }, data: { activityId } });
}

export function deleteIdea(tx: Prisma.TransactionClient, ideaId: string) {
  return tx.tripIdea.delete({ where: { id: ideaId } });
}

export function saveVote(tx: Prisma.TransactionClient, ideaId: string, userId: string) {
  return tx.tripIdeaVote.upsert({
    where: { ideaId_userId: { ideaId, userId } },
    create: { ideaId, userId },
    update: {},
  });
}

export function removeVote(tx: Prisma.TransactionClient, ideaId: string, userId: string) {
  return tx.tripIdeaVote.deleteMany({ where: { ideaId, userId } });
}
