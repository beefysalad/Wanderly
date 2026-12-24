import type { OptionalAuthContext } from "@/src/lib/auth/with-auth";
import { AppError, UnauthorizedError, ValidationError } from "@/src/lib/errors";
import type { RealtimeGrant } from "@/src/shared/realtime";
import { resolveUserId } from "../../trips/access";
import { ablyKey, guestChannel, memberChannel, signTokenRequest } from "../ably";
import type { RealtimeTokenBody } from "./schemas";

const MAX_TTL_MS = 60 * 60 * 1000;
/** Ably starts a pass's clock when the browser trades the signed request for it, up to 2 minutes later. */
const EXCHANGE_WINDOW_MS = 2 * 60 * 1000;
/** A guest with less time left than this renews their guest token first (the browser retries a 401). */
const MIN_GUEST_TTL_MS = 60 * 1000;

/** Lets the caller listen to one channel: their own, or their group's guest channel. */
export async function createRealtimeGrantService(
  context: OptionalAuthContext,
  { guestId }: RealtimeTokenBody,
): Promise<RealtimeGrant> {
  const key = ablyKey();
  if (!key) {
    throw new AppError("Live updates are not configured", 503);
  }

  if (!context.isGuest) {
    const userId = await resolveUserId(context.decodedToken);
    const channel = memberChannel(userId);
    return {
      channel,
      userId,
      tokenRequest: signTokenRequest(key, { channel, clientId: `user:${userId}`, ttl: MAX_TTL_MS }),
    };
  }

  // The group comes from the signed guest token, never from the request body.
  if (!context.guestGroupId || !context.guestExpiresAt) {
    throw new UnauthorizedError("Invalid or expired guest token");
  }
  if (!guestId) {
    throw new ValidationError("A guest id is required");
  }
  // Whenever it is traded in, the pass ends no later than the guest token.
  const remaining = context.guestExpiresAt * 1000 - Date.now() - EXCHANGE_WINDOW_MS;
  if (remaining < MIN_GUEST_TTL_MS) {
    throw new UnauthorizedError("Invalid or expired guest token");
  }

  const channel = guestChannel(context.guestGroupId);
  return {
    channel,
    userId: null,
    tokenRequest: signTokenRequest(key, {
      channel,
      clientId: `guest:${guestId}`,
      ttl: Math.min(MAX_TTL_MS, remaining),
    }),
  };
}
