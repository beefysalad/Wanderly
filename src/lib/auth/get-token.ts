import { getAuth } from "firebase/auth";

/** The signed-in user's Firebase ID token; throws when nobody is signed in. */
export function getToken() {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error("User not authenticated");
  }
  return user.getIdToken();
}
