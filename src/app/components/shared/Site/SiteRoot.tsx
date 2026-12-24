import { Familjen_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { DeviceFit } from "./DeviceFit";
import "./styles/index.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });

/** Scope for the public site's fonts and stylesheet; everything in styles/ applies only inside it. */
export function SiteRoot({ children }: { children: ReactNode }) {
  return (
    <div className={cn("site", familjen.variable)}>
      <DeviceFit />
      {children}
    </div>
  );
}
