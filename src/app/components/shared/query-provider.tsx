"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, useEffect } from "react";
// import { auth } from "@/src/lib/firebase/admin/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/src/lib/firebase";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Socket events and mutations invalidate what they change, so a short freshness window
            // only stops every remount (switching trip tabs, back navigation, window focus) from
            // refetching the same group and trip data again. Budgets have no socket event, so this
            // also bounds how long another member's budget change can go unseen.
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  );

  // Clear the cache when a signed-in user leaves. Not on the first "nobody is signed in" report: that
  // would drop requests already under way and leave signed-out visitors on a loading state for good.
  useEffect(() => {
    let previousUid: string | null = null;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null;
      if (previousUid && uid !== previousUid) queryClient.clear();
      previousUid = uid;
    });

    return () => unsubscribe();
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
