import { logger } from "@/src/lib/logger";
import { NextRequest, NextResponse } from "next/server";
import { getClientIP, withRateLimit } from "@/src/lib/rate-limit";
import { handleApiError } from "@/src/lib/handle-api-error";
import { assertHuman } from "@/src/lib/turnstile";
import { createReviewService, listReviewsService } from "./services";
import { listReviewsQuerySchema, postReviewSchema } from "./schemas";

/**
 * GET /api/reviews
 * List all reviews with pagination and optional rating filter
 * Public route - no authentication required
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const { page, limit, rating } = listReviewsQuerySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      rating: searchParams.get("rating") ?? undefined,
    });

    const result = await listReviewsService({
      page,
      limit,
      ratingFilter: rating,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/reviews
 * Create a new review
 * Public route - no authentication required, but rate limited and behind the bot check
 */
async function postHandler(req: NextRequest) {
  try {
    const { rating, comment, name, email, turnstileToken } = postReviewSchema.parse(await req.json());
    await assertHuman(req, turnstileToken, "review");
    const review = await createReviewService({ rating, comment, name, email });

    logger.info("Review created via API", {
      reviewId: review.id,
      rating: review.rating,
      ip: getClientIP(req),
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withRateLimit("reviews", postHandler);
