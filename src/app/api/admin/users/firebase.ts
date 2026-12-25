import { userAuth } from "@/src/lib/firebase-admin";

export type FirebaseDeleteResult = "deleted" | "not-found" | "skipped";

/** Deletes the Firebase account; "not-found" means it was already gone. Other errors throw. */
export async function deleteFirebaseUser(uid: string): Promise<FirebaseDeleteResult> {
  if (!userAuth) return "skipped";

  try {
    await userAuth.deleteUser(uid);
    return "deleted";
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "auth/user-not-found") {
      return "not-found";
    }
    throw error;
  }
}
