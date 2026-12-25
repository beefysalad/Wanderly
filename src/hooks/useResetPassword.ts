import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import api from "@/src/lib/axios";
import { RESET_LINK_DEAD_STATUS } from "@/src/shared/resetLink";
import { queryKeys } from "./queryKeys";

/** Used, expired or mistyped, as opposed to a check that couldn't be made. */
export const isDeadResetLink = (error: unknown) =>
  isAxiosError(error) && error.response?.status === RESET_LINK_DEAD_STATUS;

/** The email address a reset link belongs to; fails when the link no longer works. */
export function useResetEmail(token: string) {
  return useQuery({
    queryKey: queryKeys.passwordReset(token),
    queryFn: async () => (await api.post<{ email: string }>("/auth/reset-password/check", { token })).data.email,
    enabled: !!token,
    retry: (failures, error) => !isDeadResetLink(error) && failures < 2,
    // The link stops working once it is used, so never check it again behind the form.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

/** Mutation hook to save the new password. */
export function useResetPassword() {
  return useMutation<void, Error, { token: string; password: string }>({
    mutationFn: async (body) => {
      await api.post("/auth/reset-password", body);
    },
  });
}
