import { Familjen_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { DeviceFit } from "../Site/DeviceFit";
import "./styles/index.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });

/** Scope for the app's fonts and stylesheet; everything in styles/ applies only inside it. */
export function AppRoot({ children }: { children: ReactNode }) {
  return (
    <div className={cn("app", familjen.variable)}>
      <DeviceFit scope='.app' />
      {children}
    </div>
  );
}
