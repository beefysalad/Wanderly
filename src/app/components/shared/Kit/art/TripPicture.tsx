import type { TripWithGroup } from "../../tripDates";
import { tripPicture } from "../../tripScheme";
import { GroupPicture } from "./GroupPicture";

/** A trip's cover photo, or its own landscape, for cards and rows. */
export function TripPicture({ trip }: { trip: TripWithGroup }) {
  return <GroupPicture group={tripPicture(trip, trip.group)} />;
}
