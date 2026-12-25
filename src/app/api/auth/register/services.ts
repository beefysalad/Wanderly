import { hashPassword } from "@/src/lib/auth/passwords";
import { sendWelcomeEmail } from "@/src/lib/email/welcome";
import { ConflictError, ForbiddenError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { isUniqueConstraintError } from "@/src/lib/prisma-errors";
import { createUserWithPassword, findUserByEmail } from "../repository";
import { isReservedEmail } from "../reservedEmails";
import type { RegisterBody } from "./schemas";

const EMAIL_TAKEN = "Email is already in use.";

/** Creates an account with a password. The email stays unverified until they use a reset link. */
export async function registerService({ name, email: typed, password }: Omit<RegisterBody, "turnstileToken">) {
  const email = typed.toLowerCase();
  if (isReservedEmail(email)) {
    throw new ForbiddenError("This email address can't be used");
  }
  if (await findUserByEmail(email)) {
    throw new ConflictError(EMAIL_TAKEN);
  }

  try {
    const user = await createUserWithPassword({ name, email, passwordHash: await hashPassword(password) });
    logger.info("User registered", { userId: user.id });
    sendWelcomeEmail(user);
    return user;
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new ConflictError(EMAIL_TAKEN);
    throw error;
  }
}
