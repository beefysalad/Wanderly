"use client";

import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, useEffect } from "react";
// import { auth } from "@/src/lib/firebase/admin/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/src/lib/firebase";
import { dropLostAccess } from "@/src/lib/realtime/lostAccess";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError: (error, query) => dropLostAccess(client, error, query) }),
      defaultOptions: {
        queries: {
          // Live updates and mutations invalidate what they change, so a short freshness window
          // only stops every remount (switching trip tabs, back navigation, window focus) from
          // refetching the same group and trip data again. If live updates are down, coming back
          // to the tab or changing page after this long refetches.
          staleTime: 30_000,
          retry: 1,
        },
      },
    });
    return client;
  });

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
