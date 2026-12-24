import { logger } from "@/src/lib/logger";
import { welcomeEmail } from "./messages";
import { emailLater, isEmailConfigured, sendEmail } from "./send";

/** Welcomes a new account once its row exists. */
export function sendWelcomeEmail({ email, name }: { email: string; name: string }) {
  if (!isEmailConfigured()) {
    logger.warn("Welcome email skipped: RESEND_API_KEY is not configured");
    return;
  }
  emailLater("welcome", () => sendEmail(email, welcomeEmail(name)));
}
