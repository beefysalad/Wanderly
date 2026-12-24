import { z } from "zod";

/** Name, place and dates: the fields shared by the create and edit trip forms. */
export const tripDetailsSchema = z
  .object({
    tripName: z.string().trim().min(1, "Trip name is required"),
    location: z.string().trim().optional(),
    /** The group hasn't picked dates yet; whatever is in the date fields is then ignored. */
    undecided: z.boolean(),
    startDate: z.string(),
    endDate: z.string(),
  })
  .superRefine(({ undecided, startDate, endDate }, context) => {
    if (undecided) return;
    const issue = (path: "startDate" | "endDate", message: string) =>
      context.addIssue({ code: "custom", path: [path], message });
    if (!startDate) issue("startDate", "Start date is required");
    if (!endDate) issue("endDate", "End date is required");
    if (startDate && endDate && startDate > endDate) issue("startDate", "Start date must be before end date");
  });
export type TTripDetailsSchema = z.infer<typeof tripDetailsSchema>;

/** The dates to save: both, or `null` for both while they are undecided. */
export const tripFormDates = ({ undecided, startDate, endDate }: TTripDetailsSchema) =>
  undecided ? { startDate: null, endDate: null } : { startDate, endDate };
