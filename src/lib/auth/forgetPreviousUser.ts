import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/hooks/queryKeys";

/** Drops everything loaded for whoever was signed in before, except the answer to who is signed in now. */
export function forgetPreviousUser(queryClient: QueryClient): void {
  const [session] = queryKeys.session;
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== session });
  queryClient.getMutationCache().clear();
}
