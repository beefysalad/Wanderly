import type { DecodedIdToken } from "firebase-admin/auth";
import { deleteUnusedImages } from "@/src/app/api/upload/image/unused";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { storeImage } from "@/src/lib/store-image";
import { updateTripRow } from "../../../groups/[groupId]/trips/repository";
import { DEMO_GROUP_CODE } from "../../../groups/demoTrip";
import { publishToGroup } from "../../../realtime/publish";
import { syncUserToDatabaseService } from "../../../sync/syncService";
import { withTripLock } from "../../lockTrip";
import { findTripCover, findTripWithMembership } from "./repository";

/** Any member may change the cover, like a group's. */
async function findTripAsMember(token: DecodedIdToken, tripId: string) {
  const user = await syncUserToDatabaseService(token);
  const trip = await findTripWithMembership(tripId, user.id);
  if (!trip) throw new NotFoundError("Trip not found");
  if (trip.group.members.length === 0) throw new ForbiddenError("User is not a member of this group");
  if (trip.group.code === DEMO_GROUP_CODE) throw new ForbiddenError("The demo trip can't be changed");
  return { userId: user.id, groupId: trip.groupId };
}

/** Swaps the cover, tells the group, and deletes the photo it replaced. */
async function saveCover(tripId: string, userId: string, groupId: string, coverImage: string | null) {
  const { trip, previous } = await withTripLock(tripId, userId, async (tx) => {
    // Read under the lock, so two people changing it at once leave no photo behind.
    const previous = await findTripCover(tx, tripId);
    return { previous, trip: await updateTripRow(tripId, { coverImage }, tx) };
  });

  publishToGroup({ type: "trip:updated", groupId, tripId, actorId: userId });
  await deleteUnusedImages([previous]);
  return trip;
}

/** Stores a photo and makes it the trip's cover. */
export async function setTripCoverService(token: DecodedIdToken, tripId: string, file: File) {
  const { userId, groupId } = await findTripAsMember(token, tripId);
  const coverImage = await storeImage(file, "cover");

  let trip;
  try {
    trip = await saveCover(tripId, userId, groupId, coverImage);
  } catch (error) {
    await deleteUnusedImages([coverImage]);
    throw error;
  }
  logger.info("Trip cover set", { tripId, userId });
  return trip;
}

/** Goes back to the trip's landscape. */
export async function removeTripCoverService(token: DecodedIdToken, tripId: string) {
  const { userId, groupId } = await findTripAsMember(token, tripId);
  const trip = await saveCover(tripId, userId, groupId, null);
  logger.info("Trip cover removed", { tripId, userId });
  return trip;
}
