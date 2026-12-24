import type { ReactNode } from "react";
import { RealtimeProvider } from "@/src/components/realtime-provider";

/** Stays mounted while a guest moves between the pages of their group, so live updates stay connected. */
export default function GuestGroupLayout({ children }: { children: ReactNode }) {
  return <RealtimeProvider>{children}</RealtimeProvider>;
}
