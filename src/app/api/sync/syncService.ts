import { sendWelcomeEmail } from "@/src/lib/email/welcome";
import { userAuth } from "@/src/lib/firebase-admin";
import { AppError, ForbiddenError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { Prisma } from "@prisma/client";
import type { DecodedIdToken } from "firebase-admin/auth";
import { assertAccountChangesOpen } from "../admin/config/accountPause";
import {
  createUserFromFirebase,
  findUserByEmail,
  findUserByFirebaseId,
  updateUserFromFirebase,
  type FirebaseProfile,
} from "./repository";
import { isReservedEmail } from "./reservedEmails";

/**
 * Returns the database user for a Firebase token, creating or refreshing it from Firebase when
 * the user is new (or `forceSync` is set, e.g. after a profile update).
 *
 * Rows are matched by Firebase uid. An existing row is attached to a different Firebase account
 * through its email only when Firebase has verified that the caller owns that email; otherwise
 * anyone could register an unverified account with someone else's email and take over their row.
 *
 * An unverified account with no row is refused: sign-up creates the row itself after the bot check
 * (auth/register), so such an account was made by calling Firebase directly.
 */
export async function syncUserToDatabaseService(
  token: DecodedIdToken,
  forceSync: boolean = false,
) {
  if (!userAuth) {
    throw new AppError("Firebase admin not initialized", 500);
  }

  const existingUser = await findUserByFirebaseId(token.uid);

  if (existingUser && !forceSync) {
    return existingUser;
  }

  logger.info(
    forceSync
      ? "🔄 Force syncing user from Firebase after profile update"
      : "🔍 User not found, syncing from Firebase",
  );
  const firebaseUser = await userAuth.getUser(token.uid);
  if (!firebaseUser.email) {
    throw new ForbiddenError("An email address is required to use Wanderly");
  }

  const profile: FirebaseProfile = {
    email: firebaseUser.email,
    name: firebaseUser.displayName ?? "",
    imageUrl: firebaseUser.photoURL ?? "",
    disabled: firebaseUser.disabled,
  };

  const result = existingUser
    ? await updateUserFromFirebase(existingUser.id, token.uid, profile)
    : await createOrLinkUser(token.uid, profile, firebaseUser.emailVerified);

  logger.info("✅ User synced to database");
  return result;
}

async function createOrLinkUser(firebaseId: string, profile: FirebaseProfile, emailVerified: boolean) {
  if (isReservedEmail(profile.email)) {
    throw new ForbiddenError("This email address can't be used");
  }
  await assertAccountChangesOpen();

  const emailOwner = await findUserByEmail(profile.email);
  if (!emailOwner) {
    if (!emailVerified) {
      logger.warn("Refused an unverified Firebase account that didn't come through sign-up", { firebaseId });
      throw new ForbiddenError(
        "We couldn't confirm this email address. Log out, choose Forgot on the login page, then use the emailed link.",
      );
    }
    try {
      const created = await createUserFromFirebase(firebaseId, profile);
      sendWelcomeEmail(profile);
      return created;
    } catch (error) {
      // A new user's first page load syncs from several requests at once; one of them wins the insert.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const created = await findUserByFirebaseId(firebaseId);
        if (created) return created;
      }
      throw error;
    }
  }
  if (!emailVerified) {
    logger.warn("Refused to link a Firebase account to an existing user with an unverified email", {
      userId: emailOwner.id,
    });
    throw new ForbiddenError(
      "An account with this email already exists. Sign in with the method you used before.",
    );
  }
  return updateUserFromFirebase(emailOwner.id, firebaseId, profile);
}
