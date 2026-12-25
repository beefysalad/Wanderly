import { tripFormDates, type TTripDetailsSchema } from "../CreateTrip/createTripZod";

type DateFields = "undecided" | "startDate" | "endDate";

/** The dates to save, or nothing when they weren't touched, so an open form can't undo dates someone else just set. */
export const changedDates = (values: TTripDetailsSchema, changed: Partial<Record<DateFields, boolean>>) =>
  changed.undecided || changed.startDate || changed.endDate ? tripFormDates(values) : {};
