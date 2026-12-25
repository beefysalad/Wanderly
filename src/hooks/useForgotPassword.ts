import { useMutation } from "@tanstack/react-query";
import api from "@/src/lib/axios";

/** Mutation hook to email a password reset link. */
export function useForgotPassword() {
  return useMutation<void, Error, string>({
    mutationFn: async (email) => {
      await api.post("/auth/forgot-password", { email });
    },
  });
}
