"use client";

import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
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

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
