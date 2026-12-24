import { createHash } from "node:crypto";
import { passwordResetEmail } from "@/src/lib/email/messages";
import { emailLater, isEmailConfigured, sendEmail } from "@/src/lib/email/send";
import { AppError } from "@/src/lib/errors";
import { userAuth } from "@/src/lib/firebase-admin";
import { logger } from "@/src/lib/logger";
import { limit } from "@/src/lib/rate-limit";
import { errorCode } from "@/src/lib/utils/errorCode";

const NO_ACCOUNT = new Set(["auth/user-not-found", "auth/email-not-found"]);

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

    let link: string;
    try {
      link = await auth.generatePasswordResetLink(email);
    } catch (error) {
      if (NO_ACCOUNT.has(errorCode(error) ?? "")) return;
      throw error;
    }
    await sendEmail(email, passwordResetEmail(link));
  });
}
