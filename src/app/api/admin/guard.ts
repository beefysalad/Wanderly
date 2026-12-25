import type { NextRequest } from "next/server";
import { isAdminEmail, isAdminUid } from "@/src/lib/auth/admin";
import { readSession } from "@/src/lib/auth/session";
import { UnauthorizedError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";

/**
 * Rejects the request unless it comes from an admin: a user whose id is on the ADMIN_UIDS allowlist,
 * or whose VERIFIED email is on ADMIN_EMAILS. Returns the admin's email for audit logging.
 */
export async function assertAdmin(req: NextRequest): Promise<{ adminEmail: string }> {
  const user = (await readSession(req))?.user;
  if (!user) throw new UnauthorizedError("Unauthorized");

  if (!isAdminUid(user.id) && !isAdminEmail(user.email, user.emailVerified)) {
    // The reason is logged for the operator only; the client just sees "not authorised".
    logger.warn("Admin check failed", {
      reason: user.emailVerified ? "email-not-on-ADMIN_EMAILS" : "email-not-verified",
      userId: user.id,
    });
    throw new UnauthorizedError("Unauthorized");
  }
  return { adminEmail: user.email.toLowerCase() };
}
