import type { ReactNode } from "react";
import { SiteShell } from "@/src/app/components/shared/Site/SiteShell";

/** The public pages share one header, menu and footer, which stay in place while pages change. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
