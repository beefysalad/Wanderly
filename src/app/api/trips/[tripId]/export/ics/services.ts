import { NotFoundError, ValidationError } from "@/src/lib/errors";
import type { Caller } from "@/src/lib/auth/caller";
import { verifyTripAccess } from "../../../access";
import { generateICSContent } from "./ics";
import { findTripWithActivities } from "./repository";

export async function exportTripIcsService(user: Caller, tripId: string) {
  await verifyTripAccess(user, tripId);

  const trip = await findTripWithActivities(tripId);
  if (!trip) {
    throw new NotFoundError("Trip not found");
  }
  if (!trip.startDate) throw new ValidationError("Set the trip's dates first");

  return {
    content: generateICSContent(trip, trip.activities),
    fileName: `${trip.name.replace(/[^a-z0-9]/gi, "_")}_schedule.ics`,
  };
}
