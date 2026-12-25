import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { sendPasswordResetEmail } from "firebase/auth";
import api from "@/src/lib/axios";
import { ACCOUNT_CHANGES_PAUSED_STATUS } from "@/src/shared/accountPause";
import { auth } from "@/src/lib/firebase";

const NO_FALLBACK = [429, ACCOUNT_CHANGES_PAUSED_STATUS];

/**
 * Mutation hook to email a password reset link. When our own email isn't available, Firebase sends
 * its plain one instead, so nobody is locked out; a rate limit or a pause is not a reason to go around.
 */
export function useForgotPassword() {
  return useMutation<void, Error, string>({
    mutationFn: async (email) => {
      try {
        await api.post("/auth/forgot-password", { email });
      } catch (error) {
        if (isAxiosError(error) && NO_FALLBACK.includes(error.response?.status ?? 0)) throw error;
        await sendPasswordResetEmail(auth, email);
      }
    },
  });
}
