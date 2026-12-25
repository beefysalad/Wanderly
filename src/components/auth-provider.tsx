"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { QueryLike } from "@/src/app/components/shared/StateMessage/loadError";
import { useSession, type SessionUser } from "@/src/hooks/useSession";
import { forgetPreviousUser } from "@/src/lib/auth/forgetPreviousUser";

export interface AuthState {
  user: SessionUser | null;
  /** True until we know whether someone is signed in. */
  loading: boolean;
  /** Set when that couldn't be found out, which is not the same as being signed out. */
  failed: QueryLike | null;
}

export const AuthContext = createContext<AuthState | null>(null);

/** Asks once who is signed in, for the whole app; read it with `useCurrentUser`. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, isPending, isFetching, error, refetch } = useSession();
  // A later check that fails keeps the last answer.
  const unknown = data === undefined;
  const user = data ?? null;
  const state = useMemo<AuthState>(
    () => ({ user, loading: isPending, failed: unknown && error ? { isError: true, error, isFetching, refetch } : null }),
    [user, isPending, isFetching, unknown, error, refetch],
  );

  const previousId = useRef<string | null>(null);
  useEffect(() => {
    const id = user?.id ?? null;
    if (previousId.current && id !== previousId.current) forgetPreviousUser(queryClient);
    previousId.current = id;
  }, [user, queryClient]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
