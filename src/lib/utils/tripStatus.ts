export type TripStatus = "planning" | "finalized" | "ongoing" | "cancelled";

const STATUS: Record<TripStatus, string> = {
  planning: "Planning",
  finalized: "Finalized",
  ongoing: "Ongoing",
  cancelled: "Cancelled",
};

export const TRIP_STATUSES = Object.keys(STATUS) as TripStatus[];

/** A trip with no status yet is still being planned. */
export function getTripStatus(status?: string): { key: TripStatus; label: string } {
  const key = TRIP_STATUSES.find((candidate) => candidate === status) ?? "planning";
  return { key, label: STATUS[key] };
}
