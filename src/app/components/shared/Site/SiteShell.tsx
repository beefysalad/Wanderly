import type { ReactNode } from "react";
import { SiteChrome } from "./SiteChrome";
import { SiteFooter } from "./SiteFooter";
import { SiteRoot } from "./SiteRoot";

/** Header, page and footer for the public pages. Lives in the (site) layout, so it stays put between them. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <SiteRoot>
      <SiteChrome />
      {children}
      <SiteFooter />
    </SiteRoot>
  );
}
