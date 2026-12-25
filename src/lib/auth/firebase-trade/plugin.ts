import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { generateRandomString } from "better-auth/crypto";
import { z } from "zod";
import { userAuth } from "@/src/lib/firebase-admin";
import { logger } from "@/src/lib/logger";
import { errorCode } from "@/src/lib/utils/errorCode";
import { findCutover, startSessionOnce } from "./repository";

/** The token is no good, as opposed to Firebase not answering, which is worth another try. */
const REFUSED = new Set([
  "auth/argument-error",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/invalid-id-token",
  "auth/user-disabled",
  "auth/user-not-found",
]);

async function verify(idToken: string) {
  if (!userAuth) throw new APIError("SERVICE_UNAVAILABLE", { message: "Firebase isn't set up" });
  try {
    return await userAuth.verifyIdToken(idToken, true);
  } catch (error) {
    if (REFUSED.has(errorCode(error) ?? "")) return null;
    logger.error("Couldn't check an old Firebase session", error);
    throw new APIError("SERVICE_UNAVAILABLE", { message: "Please try again" });
  }
}

/**
 * People who were signed in when the app moved off Firebase stay signed in: the browser trades its old
 * session for a new one, once. A 401 means it can't be used, so the browser drops it.
 */
export const firebaseTrade = (sessionSeconds: number) =>
  ({
    id: "firebase-trade",
    endpoints: {
      tradeFirebaseSession: createAuthEndpoint(
        "/firebase-session",
        { method: "POST", body: z.object({ idToken: z.string().min(1).max(8192) }) },
        async (ctx) => {
          const decoded = await verify(ctx.body.idToken);
          const cutover = await findCutover();
          const traded =
            decoded && cutover !== null && decoded.auth_time < cutover
              ? await startSessionOnce({
                  firebaseId: decoded.uid,
                  authTime: decoded.auth_time,
                  session: {
                    token: generateRandomString(32, "a-z", "A-Z", "0-9"),
                    expiresAt: new Date(Date.now() + sessionSeconds * 1000),
                  },
                })
              : null;
          if (!traded) throw new APIError("UNAUTHORIZED", { message: "Please log in again" });

          await setSessionCookie(ctx, traded);
          logger.info("Traded a Firebase session", { userId: traded.user.id });
          return ctx.json({ ok: true });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;
