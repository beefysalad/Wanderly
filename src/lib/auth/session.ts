import type { NextResponse } from "next/server";
import { ForbiddenError } from "@/src/lib/errors";
import type { Caller } from "./caller";
import { isFromThisSite } from "./sameOrigin";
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
  if (!isFromThisSite(req)) throw new ForbiddenError("This request didn't come from Wanderly");

  const { response, headers } = await getAuth().api.getSession({ headers: req.headers, returnHeaders: true });
  if (!response || response.user.firebaseDisabled) return null;

  const { id, name, email, emailVerified, image } = response.user;
  return {
    user: { id, name, email, emailVerified, image: image ?? null },
    sessionId: response.session.id,
    finish: (reply) => {
      for (const cookie of headers.getSetCookie()) reply.headers.append("set-cookie", cookie);
      return reply;
    },
  };
}
