import { z } from "zod";

export const answerSchema = z.object({
  answer: z.enum(["going", "maybe", "no"], { error: "Answer going, maybe or no" }),
});
export type AnswerBody = z.infer<typeof answerSchema>;
