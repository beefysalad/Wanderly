import { NextRequest, NextResponse } from "next/server";
import { assertFromThisSite } from "@/src/lib/auth/sameOrigin";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { assertHuman } from "@/src/lib/turnstile";
import { assertAccountChangesOpen } from "../../admin/config/accountPause";
import { registerSchema } from "./schemas";
import { registerService } from "./services";

/**
 * POST /api/auth/register
 * Creates an email/password account after the bot check. The browser then signs in.
 * No authentication required
 */
async function handler(req: NextRequest) {
  try {
    assertFromThisSite(req);
    const { turnstileToken, ...account } = registerSchema.parse(await req.json());
    await assertHuman(req, turnstileToken, "signup");
    await assertAccountChangesOpen();
    await registerService(account);
    return NextResponse.json({ message: "Account created" }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withRateLimit("register", handler);
