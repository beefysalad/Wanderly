import type { NextResponse } from "next/server";
import { ConflictError } from "@/src/lib/errors";
import { SIGNED_IN_AS } from "@/src/shared/signedInAs";
import type { Caller } from "./caller";
import { assertFromThisSite } from "./sameOrigin";
import { getAuth } from "./server";

export interface SignedIn {
  user: Caller & { image: string | null };
  sessionId: string;
  /** Passes on the cookie when the session was just extended. */
  finish: (response: NextResponse) => NextResponse;
}

/**
 * Who is signed in, or null. The only way for our routes to read the session, so that every one of
 * them refuses requests other sites start.
 */
export async function readSession(req: Request): Promise<SignedIn | null> {
  if (!req.headers.get("cookie")?.includes("session_token")) return null;
  // A tab from before the move off Firebase, which may show someone else than the cookie is for.
  if (req.headers.has("authorization")) return null;
  assertFromThisSite(req);

  const { response, headers } = await getAuth().api.getSession({ headers: req.headers, returnHeaders: true });
  if (!response || response.user.firebaseDisabled) return null;

  const { id, name, email, emailVerified, image } = response.user;
  const expected = req.headers.get(SIGNED_IN_AS);
  if (expected && expected !== id) {
    throw new ConflictError("Someone else is logged in to this browser now. Reload the page.");
  }
  return {
    user: { id, name, email, emailVerified, image: image ?? null },
    sessionId: response.session.id,
    finish: (reply) => {
      for (const cookie of headers.getSetCookie()) reply.headers.append("set-cookie", cookie);
      return reply;
    },
  };
}
