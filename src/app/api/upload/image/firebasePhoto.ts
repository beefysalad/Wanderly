import { userAuth } from "@/src/lib/firebase-admin";
import { errorCode } from "@/src/lib/utils/errorCode";

/** Changes someone's Firebase photo from one address to another; if it is no longer `from`, it stays as it is. */
export async function swapFirebasePhoto(firebaseId: string, from: string, to: string | null): Promise<void> {
  if (!userAuth) throw new Error("Firebase Admin is not configured");

  try {
    const { photoURL } = await userAuth.getUser(firebaseId);
    if (photoURL === from) await userAuth.updateUser(firebaseId, { photoURL: to || null });
  } catch (error) {
    if (errorCode(error) !== "auth/user-not-found") throw error;
  }
}
