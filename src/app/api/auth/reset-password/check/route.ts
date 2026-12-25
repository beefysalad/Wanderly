import { NextRequest, NextResponse } from "next/server";
import { assertFromThisSite } from "@/src/lib/auth/sameOrigin";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { checkResetLinkSchema } from "../schemas";
import { checkResetLinkService } from "../services";

/** POST /api/auth/reset-password/check: whose link this is. A POST keeps the token out of server logs. */
async function handler(req: NextRequest) {
  try {
    assertFromThisSite(req);
    const { token } = checkResetLinkSchema.parse(await req.json());
    return NextResponse.json(await checkResetLinkService(token));
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withRateLimit("password-reset-link", handler);
