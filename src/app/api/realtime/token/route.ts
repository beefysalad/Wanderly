import { withOptionalAuth, type OptionalAuthContext } from "@/src/lib/auth/with-auth";
import { getClientIP, withRateLimit } from "@/src/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { realtimeTokenSchema } from "./schemas";
import { createRealtimeGrantService } from "./services";

/** POST /api/realtime/token: a short-lived, listen-only pass for the caller's live updates. */
async function handler(req: NextRequest, context: OptionalAuthContext) {
  const body = realtimeTokenSchema.parse(await req.json());
  return NextResponse.json(await createRealtimeGrantService(context, body));
}

export const POST = withOptionalAuth(
  withRateLimit("realtime-token", handler, {
    key: (req, context) => (context.isGuest ? getClientIP(req) : context.uid),
  }),
);
