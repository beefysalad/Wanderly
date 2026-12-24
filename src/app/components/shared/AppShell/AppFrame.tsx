"use client";

import { useState, type ReactNode } from "react";
import { RealtimeProvider } from "@/src/components/realtime-provider";
import { AddSheet } from "./AddSheet";
import { AppRoot } from "./AppRoot";
import { Sidebar } from "./Sidebar";
import { TabBar } from "./TabBar";

/** The navigation around every signed-in page. It stays mounted while pages change inside it. */
export function AppFrame({ children }: { children: ReactNode }) {
  const [adding, setAdding] = useState(false);

  return (
    <AppRoot>
      <RealtimeProvider>
        <div className='shell'>
          <Sidebar onAdd={() => setAdding(true)} />
          <main className='view'>{children}</main>
        </div>
        <TabBar onAdd={() => setAdding(true)} />
        <AddSheet open={adding} onClose={() => setAdding(false)} />
      </RealtimeProvider>
    </AppRoot>
  );
}
