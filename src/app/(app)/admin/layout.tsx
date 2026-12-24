"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/src/app/components/shared/AppShell/AppShell";
import { BtnLink } from "@/src/app/components/shared/Kit/Button";
import { EmptyCard } from "@/src/app/components/shared/Kit/EmptyCard";
import LoadingState from "@/src/app/components/shared/LoadingState";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import api from "@/src/lib/axios";

type Status = "checking" | "admin" | "forbidden" | "signed-out" | "error";

/** Shows the admin pages only to admins. The API checks again on every request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useCurrentUser();
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setStatus("signed-out");
      return;
    }

    setStatus("checking");
    api
      .get("/admin/me")
      .then(() => setStatus("admin"))
      .catch((error) => {
        const code = error?.response?.status;
        setStatus(code === 401 || code === 403 ? "forbidden" : "error");
      });
  }, [user, loading]);

  if (status === "admin") return <>{children}</>;

  const message = {
    checking: null,
    error: "We couldn't check your access just now. Wait a minute and reload.",
    forbidden: `${user?.email} isn't on the admin list.`,
    "signed-out": "Sign in with an admin account to continue.",
  }[status];

  return (
    <AppShell back={{ href: "/profile", crumb: "Admin" }}>
      {message ? (
        <EmptyCard scheme='purple' title='Admins only' body={message}>
          {status === "signed-out" ? <BtnLink href='/login'>Sign in</BtnLink> : null}
        </EmptyCard>
      ) : (
        <LoadingState />
      )}
    </AppShell>
  );
}
