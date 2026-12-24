import { Suspense, type ReactNode } from "react";
import AuthScreen from "@/src/app/components/pages/Auth";
import { SiteRoot } from "@/src/app/components/shared/Site/SiteRoot";

/**
 * Login and register are one screen whose halves slide past each other, so the layout draws it and the
 * pages only name themselves.
 */
export default function AuthPagesLayout({ children }: { children: ReactNode }) {
  return (
    <SiteRoot>
      <Suspense>
        <AuthScreen />
      </Suspense>
      {children}
    </SiteRoot>
  );
}
