import { useMutation } from "@tanstack/react-query";
import type { RegisterBody } from "@/src/app/api/auth/register/schemas";
import api from "@/src/lib/axios";

/**
 * Mutation hook to create an email/password account. It doesn't sign the person in.
 */
export function useRegister() {
  return useMutation<void, Error, RegisterBody>({
    mutationFn: async (data) => {
      await api.post("/auth/register", data);
    },
  });
}
