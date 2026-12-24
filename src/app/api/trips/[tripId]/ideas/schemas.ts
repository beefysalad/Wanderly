import { z } from "zod";
import { activityDateSchema } from "../activities/schemas";

export const IDEA_MAX_LENGTH = 80;

export const createIdeaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Write an idea first")
    .max(IDEA_MAX_LENGTH, `Keep it to ${IDEA_MAX_LENGTH} characters or fewer`),
});
export type CreateIdeaBody = z.infer<typeof createIdeaSchema>;

export const voteSchema = z.object({ voted: z.boolean() });
export type VoteBody = z.infer<typeof voteSchema>;

export const planIdeaSchema = z.object({ date: activityDateSchema });
export type PlanIdeaBody = z.infer<typeof planIdeaSchema>;
