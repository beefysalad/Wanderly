"use client";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";
import { AuthGuard } from "./auth-guard";
import { routeAccess } from "./routeAccess";
import { liftSweep } from "./Site/engine/pageTransition";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const access = routeAccess(pathname);

  // Every page lifts the public site's page transition once it is in place; login and register open over it.
  useEffect(() => {
    if (access !== "guestOnly") liftSweep();
  }, [pathname, access]);

  // Public pages skip the guard entirely so their server HTML is the page, not a spinner.
  if (access === "public") return <>{children}</>;

  return <AuthGuard access={access}>{children}</AuthGuard>;
};

export default AuthLayout;
