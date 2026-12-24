import type { DecodedIdToken } from "firebase-admin/auth";
import { isAdminEmail, isAdminUid } from "@/src/lib/auth/admin";
import { userAuth } from "@/src/lib/firebase-admin";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/src/lib/errors";
import { logger } from "@/src/lib/logger";
import { syncUserToDatabaseService } from "../sync/syncService";
import { deleteUnusedImages } from "../upload/image/unused";
import { findUserImage, updateUserMetadataByFirebaseId } from "./repository";
import type { UpdatePasswordBody, UpdateProfileBody } from "./schemas";

export type UpdateProfileInput = UpdateProfileBody;
export type UpdatePasswordInput = UpdatePasswordBody;

/** `isAdmin` only decides whether the profile page links to the admin pages; `assertAdmin` guards them. */
export async function getProfileService(decodedToken: DecodedIdToken) {
  const user = await syncUserToDatabaseService(decodedToken, false);
  const isAdmin = isAdminUid(decodedToken.uid) || isAdminEmail(decodedToken.email, decodedToken.email_verified);
  return { ...user, isAdmin };
}

/**
 * Firebase owns the name and photo: they are saved there first and the database row is refreshed
 * from it, so a later sync can't bring back an old value. Everything else lives only in our row.
 */
export async function updateProfileService(
  decodedToken: DecodedIdToken,
  { name, photoURL, ...metadata }: UpdateProfileInput,
) {
  const uid = decodedToken.uid;
  const firebaseUpdate = {
    ...(name !== undefined && { displayName: name }),
    ...(photoURL !== undefined && { photoURL }),
  };
  const changesFirebase = Object.keys(firebaseUpdate).length > 0;
  const oldPhoto = photoURL === undefined ? null : await findUserImage(uid);

  if (changesFirebase) {
    if (!userAuth) {
      throw new Error("Firebase admin not initialized");
    }
    await userAuth.updateUser(uid, firebaseUpdate);
  }

  // Also creates the row for a user who hasn't synced yet.
  let user = await syncUserToDatabaseService(decodedToken, changesFirebase);
  if (Object.keys(metadata).length > 0) {
    user = await updateUserMetadataByFirebaseId(uid, metadata);
  }

  if (oldPhoto && oldPhoto !== photoURL) await deleteUnusedImages([oldPhoto]);

  logger.info("Profile updated", {
    uid,
    fields: [...Object.keys(firebaseUpdate), ...Object.keys(metadata)],
  });
  return user;
}

export async function updatePasswordService(
  decodedToken: DecodedIdToken,
  input: UpdatePasswordInput,
) {
  const { currentPassword, newPassword } = input;
  const uid = decodedToken.uid;
  const email = decodedToken.email;

  if (!email) {
    throw new ValidationError("User email not found");
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    logger.error("Firebase API Key missing in environment");
    throw new Error("Configuration missing");
  }

  const verifyResponse = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password: currentPassword,
        returnSecureToken: true,
      }),
    },
  );

  if (!verifyResponse.ok) {
    const errorData = await verifyResponse.json().catch(() => ({}));
    const firebaseError = errorData?.error?.message;

    if (
      firebaseError === "INVALID_PASSWORD" ||
      firebaseError === "INVALID_LOGIN_CREDENTIALS"
    ) {
      throw new UnauthorizedError("Incorrect current password");
    }

    logger.error("Firebase verification failed", errorData);
    throw new UnauthorizedError("Failed to verify current password");
  }

  if (!userAuth) {
    throw new Error("Firebase Admin not initialized");
  }

  const firebaseUser = await userAuth.getUser(uid);
  if (!firebaseUser) {
    throw new NotFoundError("User not found");
  }

  await userAuth.updateUser(uid, { password: newPassword });
  logger.info("Password updated successfully", { uid });
}
