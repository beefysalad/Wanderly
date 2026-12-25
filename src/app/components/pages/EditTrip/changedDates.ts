import { tripFormDates, type TTripDetailsSchema } from "../CreateTrip/createTripZod";

/** The dates to save, or nothing when they are what the form opened with, so it can't undo dates someone else just set. */
export function changedDates(values: TTripDetailsSchema, opened: TTripDetailsSchema) {
  const dates = tripFormDates(values);
  const before = tripFormDates(opened);
  return dates.startDate === before.startDate && dates.endDate === before.endDate ? {} : dates;
}
