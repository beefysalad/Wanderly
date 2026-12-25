import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/src/lib/handle-api-error";
import type { Caller } from "./caller";
import { verifyGuestToken } from "./guest-token";
import { readSession } from "./session";

export interface AuthContext {
  /** The user's id, or "guest". */
  uid: string;
  user: Caller;
  sessionId: string;
}

export interface RouteContext<Params extends Record<string, string> = Record<string, string>> {
  params: Promise<Params>;
}

/**
 * Wraps a route handler that needs a signed-in user. Not being signed in is a 401; anything thrown,
 * including a database failure while reading the session, is mapped by handleApiError.
 */
export function withAuth<Params extends Record<string, string> = Record<string, string>>(
  handler: (req: NextRequest, context: AuthContext, routeContext: RouteContext<Params>) => Promise<NextResponse>,
) {
  return async (req: NextRequest, routeContext?: RouteContext<Params>): Promise<NextResponse> => {
    try {
      const signedIn = await readSession(req);
      if (!signedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const { user, sessionId, finish } = signedIn;
      return finish(await handler(req, { uid: user.id, user, sessionId }, routeContext as RouteContext<Params>));
    } catch (error) {
      return handleApiError(error);
    }
  };
}

interface MemberContext extends AuthContext {
  isGuest: false;
}

export interface GuestContext {
  uid: "guest";
  isGuest: true;
  /** The group their verified token was issued for. */
  guestGroupId: string;
  /** When their token expires, in epoch seconds. */
  guestExpiresAt: number;
}

export type OptionalAuthContext = MemberContext | GuestContext;

/**
 * Allows both signed-in users and guests (server-signed X-Guest-Token, obtained from
 * POST /api/groups/validate-code). `guestGroupId` is already verified, but each handler must still
 * check it against the group/trip actually being accessed.
 */
export function withOptionalAuth<Params extends Record<string, string> = Record<string, string>>(
  handler: (
    req: NextRequest,
    context: OptionalAuthContext,
    routeContext: RouteContext<Params>,
  ) => Promise<NextResponse>,
) {
  return async (req: NextRequest, routeContext?: RouteContext<Params>): Promise<NextResponse> => {
    const params = routeContext as RouteContext<Params>;
    try {
      const signedIn = await readSession(req);
      if (signedIn) {
        const { user, sessionId, finish } = signedIn;
        return finish(await handler(req, { uid: user.id, user, sessionId, isGuest: false }, params));
      }

      const guestToken = req.headers.get("X-Guest-Token");
      if (!guestToken) {
        return NextResponse.json(
          { error: "Unauthorized - authentication or a guest token is required" },
          { status: 401 },
        );
      }
      const verified = verifyGuestToken(guestToken);
      if (!verified) return NextResponse.json({ error: "Invalid or expired guest token" }, { status: 401 });
      return await handler(
        req,
        { uid: "guest", isGuest: true, guestGroupId: verified.groupId, guestExpiresAt: verified.expiresAt },
        params,
      );
    } catch (error) {
      return handleApiError(error);
    }
  };
}
