import { createHash } from "node:crypto";
import { appUrl } from "@/src/lib/email/appUrl";
import { passwordResetEmail } from "@/src/lib/email/messages";
import { emailLater, isEmailConfigured, sendEmail } from "@/src/lib/email/send";
import { AppError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { limit } from "@/src/lib/rate-limit";
import { createResetLink, findUserByEmail } from "../repository";
import { isReservedEmail } from "../reservedEmails";
import { hashResetToken, newResetToken } from "../resetToken";

const LINK_MS = 60 * 60 * 1000;

/**
 * Emails a reset link if the address has an account. Everything that depends on the address happens
 * after the response, so neither the answer nor its timing tells whether there is one.
 */
export function forgotPasswordService(typed: string) {
  if (!isEmailConfigured()) {
    throw new AppError("Password reset emails aren't available right now", 503);
  }

  const email = typed.toLowerCase();
  emailLater("password-reset", async () => {
    const inbox = createHash("sha256").update(email).digest("hex");
    const { allowed } = await limit("password-reset-inbox", inbox);
    if (!allowed) {
      logger.warn("Password reset skipped: too many for one address");
      return;
    }

    const user = await findUserByEmail(email);
    if (!user || user.firebaseDisabled || isReservedEmail(user.email)) return;
    const token = newResetToken();
    await createResetLink(user.id, hashResetToken(token), new Date(Date.now() + LINK_MS));
    // After the #, so it stays out of server logs.
    await sendEmail(email, passwordResetEmail(`${appUrl()}/reset-password#${token}`));
  });
}
