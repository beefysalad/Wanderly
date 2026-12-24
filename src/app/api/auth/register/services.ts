import { sendWelcomeEmail } from "@/src/lib/email/welcome";
import { userAuth } from "@/src/lib/firebase-admin";
import { AppError, ConflictError, ForbiddenError, ValidationError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { errorCode } from "@/src/lib/utils/errorCode";
import { createUserFromFirebase, findUserByEmail } from "../../sync/repository";
import { isReservedEmail } from "../../sync/reservedEmails";
import type { RegisterBody } from "./schemas";

const EMAIL_TAKEN = "Email is already in use.";

/**
 * Creates the Firebase account and its database row together. The row is what lets an account with
 * an unverified email use the app (see syncUserToDatabaseService), so accounts made by calling
 * Firebase directly, past the bot check, get nowhere.
 */
export async function registerService({ name, email, password }: Omit<RegisterBody, "turnstileToken">) {
  if (!userAuth) {
    throw new AppError("Firebase admin not initialized", 500);
  }
  if (isReservedEmail(email)) {
    throw new ForbiddenError("This email address can't be used");
  }
  // Firebase stores emails in lower case, and rows copy them from there.
  if (await findUserByEmail(email.toLowerCase())) {
    throw new ConflictError(EMAIL_TAKEN);
  }

  const account = await userAuth.createUser({ email, password, displayName: name }).catch((error) => {
    const code = errorCode(error);
    if (code === "auth/email-already-exists") throw new ConflictError(EMAIL_TAKEN);
    if (code === "auth/invalid-email") throw new ValidationError("Invalid email address.");
    if (code === "auth/invalid-password" || code === "auth/password-does-not-meet-requirements") {
      throw new ValidationError("Password is too weak.");
    }
    throw error;
  });

  try {
    const user = await createUserFromFirebase(account.uid, {
      email: account.email ?? email.toLowerCase(),
      name,
      imageUrl: "",
      disabled: false,
    });
    logger.info("User registered", { userId: user.id });
    sendWelcomeEmail(user);
    return user;
  } catch (error) {
    // Without a row the account is unusable and its email taken, so undo it and let them try again.
    await userAuth.deleteUser(account.uid).catch((cleanupError) => {
      logger.error("Couldn't remove a half-created account", { uid: account.uid, error: cleanupError });
    });
    throw error;
  }
}
