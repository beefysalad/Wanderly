import { createHash } from "node:crypto";
import { appUrl } from "@/src/lib/email/appUrl";
import { passwordResetEmail } from "@/src/lib/email/messages";
import { emailLater, isEmailConfigured, sendEmail } from "@/src/lib/email/send";
import { AppError } from "@/src/lib/errors";
import { userAuth } from "@/src/lib/firebase-admin";
import { logger } from "@/src/lib/logger";
import { limit } from "@/src/lib/rate-limit";
import { errorCode } from "@/src/lib/utils/errorCode";

/** Firebase's link opens its own plain page; ours takes the same code, after the # so it stays out of server logs. */
function ownResetLink(firebaseLink: string): string {
  const code = new URL(firebaseLink).searchParams.get("oobCode");
  if (!code) throw new Error("Firebase's reset link had no code");
  return `${appUrl()}/reset-password#${code}`;
}

/**
 * Emails a reset link if the address has an account. Everything that depends on the address happens
 * after the response, so neither the answer nor its timing tells whether there is one.
 */
export function forgotPasswordService(email: string) {
  const auth = userAuth;
  if (!auth || !isEmailConfigured()) {
    // The login page then asks Firebase to send its own email.
    throw new AppError("Password reset emails aren't available right now", 503);
  }

  emailLater("password-reset", async () => {
    const inbox = createHash("sha256").update(email).digest("hex");
    const { allowed } = await limit("password-reset-inbox", inbox);
    if (!allowed) {
      logger.warn("Password reset skipped: too many for one address");
      return;
    }

    try {
      await auth.getUserByEmail(email);
    } catch (error) {
      if (errorCode(error) === "auth/user-not-found") return;
      throw error;
    }
    const link = await auth.generatePasswordResetLink(email);
    await sendEmail(email, passwordResetEmail(ownResetLink(link)));
  });
}
