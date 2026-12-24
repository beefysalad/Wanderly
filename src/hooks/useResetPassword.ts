import { useMutation, useQuery } from "@tanstack/react-query";
import { confirmPasswordReset, signInWithEmailAndPassword, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "@/src/lib/firebase";
import { errorCode } from "@/src/lib/utils/errorCode";
import { queryKeys } from "./queryKeys";

const DEAD_LINK = new Set([
  "auth/expired-action-code",
  "auth/invalid-action-code",
  "auth/user-disabled",
  "auth/user-not-found",
]);

/** Used, expired or mistyped, as opposed to a check that couldn't be made. */
export const isDeadResetLink = (error: unknown) => DEAD_LINK.has(errorCode(error) ?? "");

/** The email address a reset link belongs to; fails when the link no longer works. */
export function useResetEmail(code: string) {
  return useQuery({
    queryKey: queryKeys.passwordReset(code),
    queryFn: () => verifyPasswordResetCode(auth, code),
    enabled: !!code,
    retry: (failures, error) => !isDeadResetLink(error) && failures < 2,
    // The link stops working once it is used, so never check it again behind the form.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

/** Mutation hook to save the new password. */
export function useResetPassword() {
  return useMutation<void, Error, { code: string; password: string }>({
    mutationFn: ({ code, password }) => confirmPasswordReset(auth, code, password),
  });
}

/** Mutation hook to log in with the password that was just saved. */
export function useSignInAfterReset() {
  return useMutation<void, Error, { email: string; password: string }>({
    mutationFn: async ({ email, password }) => {
      await signInWithEmailAndPassword(auth, email, password);
    },
  });
}
