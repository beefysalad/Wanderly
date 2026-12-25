import type { Prisma } from "@prisma/client";
import type { DecodedIdToken } from "firebase-admin/auth";
import { ConflictError, NotFoundError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { assertCanModify } from "../../../groups/permissions";
import { publishToGroup } from "../../../realtime/publish";
import { syncUserToDatabaseService } from "../../../sync/syncService";
import { isPublicDemoTrip, verifyGuestTripAccess, verifyTripAccess } from "../../access";
import { withTripLock, type LockedTrip } from "../../lockTrip";
import { assertTripOpen } from "../../tripClock";
import { createActivityRow } from "../activities/repository";
import { announceNewActivity, assertWithinTrip } from "../activities/services";
import { createIdea, deleteIdea, findIdea, linkIdea, listIdeas, removeVote, saveVote } from "./repository";
import type { CreateIdeaBody, PlanIdeaBody, VoteBody } from "./schemas";

/** `viewerId` tells whose vote is "yours"; null for someone who only looks. */
export async function listIdeasService(token: DecodedIdToken, tripId: string) {
  if (await isPublicDemoTrip(tripId)) return { ideas: await listIdeas(tripId), viewerId: null };
  const { user } = await verifyTripAccess(token, tripId);
  return { ideas: await listIdeas(tripId), viewerId: user.id };
}

export async function listIdeasForGuestService(guestGroupId: string, tripId: string) {
  await verifyGuestTripAccess(guestGroupId, tripId);
  return { ideas: await listIdeas(tripId), viewerId: null };
}

async function findIdeaInTrip(tx: Prisma.TransactionClient, tripId: string, ideaId: string) {
  const idea = await findIdea(tx, ideaId);
  if (!idea || idea.tripId !== tripId) throw new NotFoundError("Idea not found");
  return idea;
}

const ideaChanged = (trip: LockedTrip, itemId: string, actorId?: string) =>
  publishToGroup({ type: "idea:changed", groupId: trip.groupId, tripId: trip.id, itemId, ...(actorId && { actorId }) });

export async function addIdeaService(token: DecodedIdToken, tripId: string, { title }: CreateIdeaBody) {
  const user = await syncUserToDatabaseService(token);
  const { trip, idea } = await withTripLock(tripId, user.id, async (tx, trip) => {
    assertTripOpen(trip);
    return { trip, idea: await createIdea(tx, { tripId, title, createdById: user.id }) };
  });
  ideaChanged(trip, idea.id, user.id);
  logger.info("Trip idea added", { tripId, ideaId: idea.id });
  return idea;
}

export async function voteService(token: DecodedIdToken, tripId: string, ideaId: string, { voted }: VoteBody) {
  const user = await syncUserToDatabaseService(token);
  const trip = await withTripLock(tripId, user.id, async (tx, trip) => {
    await findIdeaInTrip(tx, tripId, ideaId);
    assertTripOpen(trip);
    await (voted ? saveVote : removeVote)(tx, ideaId, user.id);
    return trip;
  });
  // Without who did it: people only get to see how many voted, and guests hear this too.
  ideaChanged(trip, ideaId);
}

/** Turns an idea into a normal activity on one of the trip's days. Only the first of two people doing so succeeds. */
export async function planIdeaService(token: DecodedIdToken, tripId: string, ideaId: string, { date }: PlanIdeaBody) {
  const user = await syncUserToDatabaseService(token);
  const { trip, activity } = await withTripLock(tripId, user.id, async (tx, trip) => {
    const idea = await findIdeaInTrip(tx, tripId, ideaId);
    assertTripOpen(trip);
    if (idea.activityId) throw new ConflictError("This idea is already on the plan");
    assertWithinTrip(date, trip);

    const activity = await createActivityRow(
      {
        tripId,
        title: idea.title,
        date,
        startTime: null,
        endTime: null,
        location: null,
        notes: null,
        transportationMode: null,
        pickupTime: null,
        pickupLocation: null,
        dropoffLocation: null,
      },
      tx,
    );
    await linkIdea(tx, ideaId, activity.id);
    return { trip, activity };
  });
  await announceNewActivity({ id: tripId, groupId: trip.groupId, name: trip.name }, user, activity);
  logger.info("Trip idea planned", { tripId, ideaId, activityId: activity.id });
  return activity;
}

/** Leaves the activity it became alone. */
export async function deleteIdeaService(token: DecodedIdToken, tripId: string, ideaId: string) {
  const user = await syncUserToDatabaseService(token);
  const trip = await withTripLock(tripId, user.id, async (tx, trip) => {
    const idea = await findIdeaInTrip(tx, tripId, ideaId);
    assertCanModify(
      { actorId: user.id, allowedUserIds: [idea.createdById], groupOwnerId: trip.groupOwnerId },
      "Only the person who added this idea or the group owner can delete it",
    );
    await deleteIdea(tx, ideaId);
    return trip;
  });
  ideaChanged(trip, ideaId, user.id);
  logger.info("Trip idea deleted", { tripId, ideaId });
}
