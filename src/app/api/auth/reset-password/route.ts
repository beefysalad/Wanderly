import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { assertAccountChangesOpen } from "../../admin/config/accountPause";
import { resetPasswordSchema } from "./schemas";
import { resetPasswordService } from "./services";

/** POST /api/auth/reset-password: saves a new password with an emailed link's token. */
async function handler(req: NextRequest) {
  try {
    const body = resetPasswordSchema.parse(await req.json());
    await assertAccountChangesOpen();
    await resetPasswordService(body);
    return NextResponse.json({ message: "Password saved" });
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withRateLimit("password-reset-link", handler);
