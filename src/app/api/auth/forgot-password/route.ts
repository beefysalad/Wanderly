import { NextRequest, NextResponse } from "next/server";
import { assertFromThisSite } from "@/src/lib/auth/sameOrigin";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { assertAccountChangesOpen } from "../../admin/config/accountPause";
import { forgotPasswordSchema } from "./schemas";
import { forgotPasswordService } from "./services";

/**
 * POST /api/auth/forgot-password
 * Emails a password reset link. The answer is the same whether or not the account exists.
 * No authentication required
 */
async function handler(req: NextRequest) {
  try {
    assertFromThisSite(req);
    const { email } = forgotPasswordSchema.parse(await req.json());
    await assertAccountChangesOpen();
    forgotPasswordService(email);
    return NextResponse.json({ message: "If an account exists, a reset link is on its way" });
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withRateLimit("password-reset", handler);
