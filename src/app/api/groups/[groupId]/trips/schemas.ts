import { z } from "zod";

// A page opened before trips had stages may still send "ongoing", which now comes from the dates.
const tripStatusSchema = z
  .enum(["planning", "finalized", "ongoing", "cancelled"])
  .transform((status) => (status === "ongoing" ? "finalized" : status));

const BOTH_DATES = { message: "Pick both dates, or leave both out", path: ["endDate"] };

// A bare `z.coerce.date()` would turn `null` into 1970-01-01 (`new Date(null)`),
// so require a non-empty string or a number before coercing.
const dateInputSchema = z
  .union([z.string().min(1), z.number()], { error: "Invalid date format" })
  .pipe(z.coerce.date({ error: "Invalid date format" }));

export const createTripSchema = z
  .object({
    tripName: z.string().trim().min(1, "Trip name is required"),
    startDate: dateInputSchema.nullish(),
    endDate: dateInputSchema.nullish(),
    location: z.string().trim().nullish(),
    status: tripStatusSchema.optional().default("planning"),
  })
  .refine((data) => !data.startDate === !data.endDate, BOTH_DATES)
  .refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
    message: "Start date must be before end date",
    path: ["endDate"],
  });
export type CreateTripBody = z.infer<typeof createTripSchema>;

export const updateTripSchema = z
  .object({
    name: z.string().trim().min(1, "Trip name cannot be empty").optional(),
    /** `null` clears a date; a missing one stays as it is. */
    startDate: dateInputSchema.nullable().optional(),
    endDate: dateInputSchema.nullable().optional(),
    location: z.string().trim().nullish(),
    status: tripStatusSchema.optional(),
  })
  .refine((data) => (data.startDate === null) === (data.endDate === null), BOTH_DATES)
  // Only checkable when both dates are sent; the service checks a lone date against the stored one.
  .refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
    message: "Start date must be before end date",
    path: ["endDate"],
  });
export type UpdateTripBody = z.infer<typeof updateTripSchema>;
