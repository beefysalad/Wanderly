import { logger } from "@/src/lib/logger";
import { ForbiddenError, NotFoundError, ValidationError } from "@/src/lib/errors";
import type { DecodedIdToken } from "firebase-admin/auth";
import { NotificationType, type Prisma } from "@prisma/client";
import { syncUserToDatabaseService } from "../../../sync/syncService";
import { notifyGroupMembers } from "../../../notifications/notifyMembers";
import { publishToGroup } from "../../../realtime/publish";
import { deleteUnusedImages } from "@/src/app/api/upload/image/unused";
import { findGroupMembership, findGroupOwnership } from "../../repository";
import { FORMER_MEMBER, personName } from "../../transformers";
import { withDeadlockRetry, withTripLock, type LockedTrip } from "@/src/app/api/trips/lockTrip";
import { countTripActivities, createTripRow, deleteTripRow, findTripById, listTripImages, updateTripRow } from "./repository";
import type { CreateTripBody, UpdateTripBody } from "./schemas";

const DATES_TO_LOCK = "Set the trip's dates before locking it in";

async function getOrCreateUser(token: DecodedIdToken) {
  return syncUserToDatabaseService(token);
}

async function verifyGroupMembership(token: DecodedIdToken, groupId: string) {
  const user = await getOrCreateUser(token);

  const membership = await findGroupMembership(groupId, user.id);
  if (!membership) {
    throw new ForbiddenError("User is not a member of this group");
  }

  const group = await findGroupOwnership(groupId);
  if (!group) {
    throw new NotFoundError("Group not found");
  }

  return { user, group };
}

async function verifyTripInGroup(groupId: string, tripId: string) {
  const trip = await findTripById(tripId);
  if (!trip) {
    throw new NotFoundError("Trip not found");
  }
  if (trip.groupId !== groupId) {
    // Same message as the missing-trip case so callers can't probe whether an
    // ID exists in some other group.
    throw new NotFoundError("Trip not found");
  }
  return trip;
}

export async function createTripService(
  token: DecodedIdToken,
  groupId: string,
  data: CreateTripBody,
) {
  const { user, group } = await verifyGroupMembership(token, groupId);
  if (data.status === "finalized" && !data.startDate) throw new ValidationError(DATES_TO_LOCK);

  const trip = await createTripRow({
    groupId,
    createdById: user.id,
    name: data.tripName,
    startDate: data.startDate ?? null,
    endDate: data.endDate ?? null,
    location: data.location || null,
    status: data.status,
  });

  publishToGroup({ type: "trip:created", groupId, tripId: trip.id, actorId: user.id });

  await notifyGroupMembers(groupId, user.id, {
    type: NotificationType.trip_created,
    title: "New Trip Created",
    message: `${user.name || user.email} created trip '${data.tripName}' in ${group.name}`,
    relatedTripId: trip.id,
  });

  logger.info("Trip created", { tripId: trip.id, groupId });
  return trip;
}

/** The dates and status a trip would end up with, checked together. `null` clears a date, a missing one stays. */
async function assertDatesFit(current: LockedTrip, updates: UpdateTripBody, tx: Prisma.TransactionClient) {
  const startDate = updates.startDate !== undefined ? updates.startDate : current.startDate;
  const endDate = updates.endDate !== undefined ? updates.endDate : current.endDate;
  if (!startDate !== !endDate) {
    throw new ValidationError("Pick both dates, or leave both out");
  }
  if (startDate && endDate) {
    if (startDate > endDate) throw new ValidationError("Start date must be before end date");
    return;
  }

  if (updates.status === "finalized") throw new ValidationError(DATES_TO_LOCK);
  if (!current.startDate) return;
  if (current.status === "finalized" && updates.status === undefined) {
    throw new ValidationError("Open the trip up again before clearing its dates");
  }
  if ((await countTripActivities(current.id, tx)) > 0) {
    throw new ValidationError("Move or delete this trip's plans before clearing its dates");
  }
}

export async function updateTripService(
  token: DecodedIdToken,
  groupId: string,
  tripId: string,
  updates: UpdateTripBody,
) {
  const { user } = await verifyGroupMembership(token, groupId);

  const { trip, justLocked } = await withTripLock(tripId, user.id, async (tx, current) => {
    // Same message as a missing trip, so callers can't probe whether an ID exists in some other group.
    if (current.groupId !== groupId) throw new NotFoundError("Trip not found");
    await assertDatesFit(current, updates, tx);

    const trip = await updateTripRow(
      tripId,
      {
        ...(updates.name !== undefined && { name: updates.name }),
        ...(updates.startDate !== undefined && { startDate: updates.startDate }),
        ...(updates.endDate !== undefined && { endDate: updates.endDate }),
        ...(updates.location !== undefined && { location: updates.location || null }),
        ...(updates.status !== undefined && { status: updates.status }),
      },
      tx,
    );
    // Judged under the lock, so two people locking it in at once send one notice.
    return { trip, justLocked: updates.status === "finalized" && current.status !== "finalized" };
  });

  publishToGroup({ type: justLocked ? "trip:locked" : "trip:updated", groupId, tripId, actorId: user.id });

  if (justLocked) {
    await notifyGroupMembers(groupId, user.id, {
      type: NotificationType.trip_updated,
      title: "Trip locked in",
      message: `${personName(user) ?? FORMER_MEMBER} locked in '${trip.name}'`,
      relatedTripId: tripId,
    });
  }

  logger.info("Trip updated", { tripId, groupId });
  return trip;
}

export async function deleteTripService(
  token: DecodedIdToken,
  groupId: string,
  tripId: string,
) {
  const { user, group } = await verifyGroupMembership(token, groupId);
  const trip = await verifyTripInGroup(groupId, tripId);

  // Once the creator's account is deleted, the trip is the group owner's to delete.
  if ((trip.createdById ?? group.createdById) !== user.id) {
    throw new ForbiddenError("Only the trip creator can delete this trip");
  }

  // Read first: the expenses are deleted with the trip.
  const images = await listTripImages(tripId);
  await withDeadlockRetry(() => deleteTripRow(tripId));
  await deleteUnusedImages(images);
  publishToGroup({ type: "trip:deleted", groupId, tripId, actorId: user.id });

  // After the delete, so a failed one announces nothing. No relatedTripId: the row is gone.
  await notifyGroupMembers(groupId, user.id, {
    type: NotificationType.trip_deleted,
    title: "Trip Deleted",
    message: `${user.name || user.email} deleted trip '${trip.name}' from ${group.name}`,
  });

  logger.info("Trip deleted", { tripId, groupId });
}
