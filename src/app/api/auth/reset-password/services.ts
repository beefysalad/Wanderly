import { hashPassword } from "@/src/lib/auth/passwords";
import { AppError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { RESET_LINK_DEAD_STATUS } from "@/src/shared/resetLink";
import { findResetLinkEmail, resetPassword } from "../repository";
import { hashResetToken } from "../resetToken";
import type { ResetPasswordBody } from "./schemas";

const deadLink = () => new AppError("This link has expired", RESET_LINK_DEAD_STATUS);

/** Whose password a link changes, so the page can say so. Only the person who got the email has the link. */
export async function checkResetLinkService(token: string) {
  const email = await findResetLinkEmail(hashResetToken(token));
  if (!email) throw deadLink();
  return { email };
}

export async function resetPasswordService({ token, password }: ResetPasswordBody) {
  if (!(await resetPassword(hashResetToken(token), await hashPassword(password)))) throw deadLink();
  logger.info("Password reset");
}
