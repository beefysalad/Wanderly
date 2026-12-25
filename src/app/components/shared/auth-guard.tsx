"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { safeRedirectPath } from "@/src/lib/utils/redirect";

import LoadingState from "../shared/LoadingState";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { SoloPage } from "./AppShell/SoloPage";
import { StateMessage } from "./StateMessage";
import { guardOutcome, type RouteAccess } from "./routeAccess";

interface AuthGuardProps {
  children: React.ReactNode;
  access: Exclude<RouteAccess, "public">;
}

/** Where the login page was asked to lead, so this and the form agree on it. */
const nextPath = () =>
  safeRedirectPath(typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("redirect"));

/** Holds a protected or guest-only page behind a spinner until we know who is signed in, then renders or redirects. */
export function AuthGuard({ children, access }: AuthGuardProps) {
  const { user, loading, failed } = useCurrentUser();
  const router = useRouter();
  const { render, redirectTo } = guardOutcome(access, { user, loading, next: nextPath() });

  useEffect(() => {
    if (redirectTo && !failed) router.replace(redirectTo);
  }, [redirectTo, failed, router]);

  if (access === "protected" && failed) {
    return (
      <SoloPage>
        <StateMessage variant='error' query={failed} what='your account' />
      </SoloPage>
    );
  }
  if (!render) return <LoadingState fullScreen />;

  return <>{children}</>;
}
