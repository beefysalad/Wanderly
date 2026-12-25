import { isAdminEmail, isAdminUid } from "@/src/lib/auth/admin";
import type { Caller } from "@/src/lib/auth/caller";
import { hashPassword, isRightPassword } from "@/src/lib/auth/passwords";
import { ConflictError, UnauthorizedError, ValidationError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { changePassword, findPasswordHash } from "../auth/repository";
import { deleteUnusedImages } from "../upload/image/unused";
import { findProfile, findUserImage, updateProfile } from "./repository";
import type { UpdatePasswordBody, UpdateProfileBody } from "./schemas";

/** `isAdmin` only decides whether the profile page links to the admin pages; `assertAdmin` guards them. */
export async function getProfileService({ id, email, emailVerified }: Caller) {
  const isAdmin = isAdminUid(id) || isAdminEmail(email, emailVerified);
  return { ...(await findProfile(id)), isAdmin };
}

export async function updateProfileService({ id }: Caller, { photoURL, ...fields }: UpdateProfileBody) {
  const oldPhoto = photoURL === undefined ? null : await findUserImage(id);
  const user = await updateProfile(id, { ...fields, imageUrl: photoURL });
  if (oldPhoto && oldPhoto !== photoURL) await deleteUnusedImages([oldPhoto]);

  logger.info("Profile updated", { userId: id });
  return user;
}

/** Changes the password and signs out every other device. */
export async function updatePasswordService(
  { id }: Caller,
  sessionId: string,
  { currentPassword, newPassword }: UpdatePasswordBody,
) {
  const hash = await findPasswordHash(id);
  if (!hash) {
    throw new ValidationError(
      "You log in with Google, so there's no password to change. To add one, log out and choose Forgot.",
    );
  }
  if (!(await isRightPassword({ hash, password: currentPassword }))) {
    throw new UnauthorizedError("Incorrect current password");
  }
  const passwordHash = await hashPassword(newPassword);
  if (!(await changePassword({ userId: id, checkedHash: hash, passwordHash, keepSessionId: sessionId }))) {
    throw new ConflictError("Your password was changed somewhere else. Please log in again.");
  }
  logger.info("Password updated successfully", { userId: id });
}
