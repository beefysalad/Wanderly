import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { queryKeys } from "@/src/hooks/queryKeys";
import type { RealtimeEvent } from "@/src/shared/realtime";
import { cachedGroup } from "./cache";

/** The cached data an event makes stale. */
export function staleKeys(event: RealtimeEvent): QueryKey[] {
  switch (event.type) {
    case "notifications:changed":
      return [queryKeys.notifications.all];
    // `groups.all` covers the list and every group's own page.
    // Someone leaving takes their votes with them.
    case "group:updated":
      return [queryKeys.groups.all, queryKeys.ideas.all];
    case "group:deleted":
    case "group:left":
    case "trip:created":
    case "trip:updated":
    case "trip:locked":
    case "trip:deleted":
    case "answer:changed":
      return [queryKeys.groups.all];
    case "idea:changed":
      return [queryKeys.ideas.trip(event.tripId)];
    // Expenses can be linked to an activity and show its title, and an idea can have become it.
    case "activity:created":
    case "activity:updated":
    case "activity:deleted":
      return [
        queryKeys.groups.detail(event.groupId),
        queryKeys.expenses.trip(event.tripId),
        queryKeys.ideas.trip(event.tripId),
      ];
    case "expense:created":
    case "expense:updated":
    case "expense:deleted":
      return [
        queryKeys.expenses.trip(event.tripId),
        queryKeys.paymentLogs.trip(event.tripId),
        queryKeys.groups.detail(event.groupId),
      ];
  }
}

/** Everything live updates keep fresh, for when some may have been missed. */
export const LIVE_KEYS: QueryKey[] = [
  queryKeys.groups.all,
  queryKeys.expenses.all,
  queryKeys.ideas.all,
  queryKeys.paymentLogs.all,
  queryKeys.notifications.all,
];

/** Refetches what is on screen and marks the rest stale. Settles once the refetches have. */
export async function refresh(queryClient: QueryClient, keys: QueryKey[]) {
  // TanStack doesn't restart a first load that is under way, and its answer may be older than the change.
  const firstLoads = keys
    .flatMap((queryKey) => queryClient.getQueryCache().findAll({ queryKey }))
    .filter(({ state }) => state.data === undefined && state.fetchStatus === "fetching");

  await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
  await Promise.all(
    [...new Set(firstLoads)]
      .filter(({ state }) => state.data !== undefined)
      .map(({ queryKey }) => queryClient.invalidateQueries({ queryKey, exact: true })),
  );
}

/**
 * Drops a trip's data. An open page asks again and, once refused, shows its "can't find this" state;
 * a plain refetch would keep showing the last copy.
 */
export function forgetTrip(queryClient: QueryClient, tripId: string) {
  const keys: QueryKey[] = [
    queryKeys.expenses.trip(tripId),
    queryKeys.ideas.trip(tripId),
    queryKeys.paymentLogs.trip(tripId),
  ];
  for (const queryKey of keys) {
    void queryClient.resetQueries({ queryKey });
  }
}

/** Drops the data of every trip in a group. */
export function forgetTrips(queryClient: QueryClient, groupId: string) {
  for (const trip of cachedGroup(queryClient, groupId)?.trips ?? []) forgetTrip(queryClient, trip.id);
}

/** Drops a group the person can no longer see, with all its trips. */
export function forgetGroup(queryClient: QueryClient, groupId: string) {
  // The group's own data names its trips, so they go first.
  forgetTrips(queryClient, groupId);
  void queryClient.resetQueries({ queryKey: queryKeys.groups.detail(groupId) });
}
