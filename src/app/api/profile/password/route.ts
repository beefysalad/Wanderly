import { withAuth, type AuthContext } from "@/src/lib/auth/with-auth";
import { withRateLimit } from "@/src/lib/rate-limit";
import { handleApiError } from "@/src/lib/handle-api-error";
import { NextRequest, NextResponse } from "next/server";
import { assertAccountChangesOpen } from "../../admin/config/accountPause";
import { updatePasswordSchema } from "../schemas";
import { updatePasswordService } from "../services";

async function patchHandler(req: NextRequest, context: AuthContext) {
  try {
    const body = updatePasswordSchema.parse(await req.json());
    await assertAccountChangesOpen();
    await updatePasswordService(context.user, context.sessionId, body);
    return NextResponse.json(
      { message: "Password updated successfully" },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export const PATCH = withAuth(
  withRateLimit("password-change", patchHandler, { key: (_req, context) => context.uid }),
);
