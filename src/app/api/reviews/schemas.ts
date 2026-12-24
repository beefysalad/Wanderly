import { z } from "zod";
import { turnstileTokenSchema } from "@/src/lib/turnstile-token";

export const listReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(10000).default(10),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;

export const createReviewSchema = z.object({
  rating: z
    .number()
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating must be at most 5 stars"),
  comment: z.string().min(10, "Comment must be at least 10 characters"),
  name: z.string().optional(),
  email: z.string().optional(),
});
export type CreateReviewBody = z.infer<typeof createReviewSchema>;

/** What the browser posts: the form plus its bot check token. */
export const postReviewSchema = createReviewSchema.extend({ turnstileToken: turnstileTokenSchema });
export type PostReviewBody = z.infer<typeof postReviewSchema>;
