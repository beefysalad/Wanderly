import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { auth } from "@/src/lib/firebase";
import { errorCode } from "@/src/lib/utils/errorCode";

const GOOGLE_ERRORS: Record<string, string | null> = {
  "auth/popup-closed-by-user": null,
  "auth/cancelled-popup-request": null,
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/account-exists-with-different-credential":
    "An account with this email already exists. Sign in with your password instead.",
  "auth/operation-not-allowed": "Google sign-in isn't available yet.",
};

/** Google sign-in for both forms. Closing the window is not an error. */
export function useGoogleSignIn(onSuccess: () => void, onError: (message: string) => void) {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      onSuccess();
    } catch (err) {
      const known = GOOGLE_ERRORS[errorCode(err) ?? ""];
      if (known !== null) onError(known ?? "Couldn't sign in with Google. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading };
}
