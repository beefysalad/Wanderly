import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { carryOverOldSession, forgetOldSession } from "@/src/lib/auth/oldFirebaseSession";
import { queryKeys } from "./queryKeys";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
}

async function readSession(): Promise<SessionUser | null> {
  const { data } = await axios.get<{ user: SessionUser | null }>("/api/auth/session", {
    timeout: 15_000,
  });
  return data.user;
}

/** Who is signed in. For `AuthProvider`; everything else reads `useCurrentUser`. */
export function useSession() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: async () => (await readSession()) ?? (await carryOverOldSession(readSession)),
    retry: 2,
    // Notices signing in or out in another tab.
    refetchOnWindowFocus: "always",
  });
}

export function useSignIn() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { email: string; password: string }>({
    mutationFn: async (credentials) => {
      await axios.post("/api/auth/sign-in/email", credentials);
      await forgetOldSession();
    },
    // Awaited, so the page behind the login knows who this is. Going there without knowing would lead straight back.
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: queryKeys.session }, { throwOnError: true });
      if (!queryClient.getQueryData(queryKeys.session)) throw new Error("Logged in, but the session wasn't kept");
    },
  });
}

/** Leaves for Google's page. It comes back to `next`, or to the login page with `?error=`. */
export function useGoogleSignIn() {
  return useMutation<void, Error, { next: string }>({
    mutationFn: async ({ next }) => {
      const { data } = await axios.post<{ url: string }>("/api/auth/sign-in/social", {
        provider: "google",
        callbackURL: next,
        errorCallbackURL: `/login?redirect=${encodeURIComponent(next)}`,
      });
      window.location.assign(data.url);
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: async () => {
      await axios.post("/api/auth/sign-out", {});
      await forgetOldSession();
    },
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.session });
      queryClient.setQueryData(queryKeys.session, null);
    },
  });
}
