import type { Caller } from "@/src/lib/auth/caller";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";
import { DEMO_GROUP_CODE } from "../groups/demoTrip";
import { findGroupMembership } from "../groups/repository";
import { findTripAccessInfo } from "./repository";

/** Verifies the caller belongs to the trip's group. Every trip-scoped request goes through it. */
export async function verifyTripAccess(user: Caller, tripId: string) {
  const trip = await findTripAccessInfo(tripId);
  if (!trip) {
    throw new NotFoundError("Trip not found");
  }

  const membership = await findGroupMembership(trip.groupId, user.id);
  if (!membership) {
    throw new ForbiddenError("User does not have access to this trip");
  }

  return { trip };
}

// The guest's token proves which group they validated; make sure that is the trip's group.
export async function verifyGuestTripAccess(guestGroupId: string, tripId: string) {
  const trip = await findTripAccessInfo(tripId);
  if (!trip) {
    throw new NotFoundError("Trip not found");
  }
  if (trip.groupId !== guestGroupId) {
    throw new ForbiddenError("Invalid guest access");
  }
  return { trip: { id: trip.id, groupId: trip.groupId } };
}

/**
 * The one public demo trip (see issue #237) is readable by anyone, signed in or not — used only
 * by read-only list/get services. Never use this to gate a write path; those must keep going
 * through verifyTripAccess's real membership check unchanged, or any
 * signed-in user could write to the demo trip.
 */
export async function isPublicDemoTrip(tripId: string): Promise<boolean> {
  const trip = await findTripAccessInfo(tripId);
  return trip?.group.code === DEMO_GROUP_CODE;
}
