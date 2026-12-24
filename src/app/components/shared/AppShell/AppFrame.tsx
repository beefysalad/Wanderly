"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { RealtimeProvider } from "@/src/components/realtime-provider";
import { cn } from "@/src/lib/utils";
import { AddSheet } from "./AddSheet";
import { AppRoot } from "./AppRoot";
import { Sidebar } from "./Sidebar";
import { isSidebarSlim, onSidebarChange, setSidebarSlim } from "./sidebarPref";
import { TabBar } from "./TabBar";

/** The navigation around every signed-in page. It stays mounted while pages change inside it. */
export function AppFrame({ children }: { children: ReactNode }) {
  const [adding, setAdding] = useState(false);
  const slim = useSyncExternalStore(onSidebarChange, isSidebarSlim, () => false);

  return (
    <AppRoot>
      <RealtimeProvider>
        <div className={cn("shell", slim && "slim")}>
          <Sidebar slim={slim} onToggle={() => setSidebarSlim(!slim)} onAdd={() => setAdding(true)} />
          <main className='view'>{children}</main>
        </div>
        <TabBar onAdd={() => setAdding(true)} />
        <AddSheet open={adding} onClose={() => setAdding(false)} />
      </RealtimeProvider>
    </AppRoot>
  );
}
