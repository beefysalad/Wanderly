import { hashPassword, verifyPassword } from "better-auth/crypto";
import { isFirebasePassword, verifyFirebasePassword } from "./firebasePassword";

export { hashPassword };

/** Whether `password` is the one behind a stored hash, ours or one brought over from Firebase. */
export function isRightPassword({ hash, password }: { hash: string; password: string }): Promise<boolean> {
  return isFirebasePassword(hash) ? verifyFirebasePassword(hash, password) : verifyPassword({ hash, password });
}
