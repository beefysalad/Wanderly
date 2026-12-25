import { GOOGLE_REFUSED } from "@/src/shared/googleSignIn";

const MESSAGES: Record<string, string | null> = {
  // They changed their mind on Google's page.
  access_denied: null,
  [GOOGLE_REFUSED.unverifiedEmail]:
    "You signed up with a password. To use Google too, choose Forgot once so we know the email is yours.",
  [GOOGLE_REFUSED.reservedEmail]: "This email address can't be used.",
  [GOOGLE_REFUSED.paused]: "We're updating how accounts work. Please try again in a few minutes.",
  [GOOGLE_REFUSED.disabled]: "This account can't be used. Email us if that's a mistake.",
};

/** What to say about the `?error=` Google sign-in came back with. */
export function googleErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return code in MESSAGES ? MESSAGES[code] : "Couldn't sign in with Google. Please try again.";
}
