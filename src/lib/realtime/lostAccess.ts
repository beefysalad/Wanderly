import type { Query, QueryClient } from "@tanstack/react-query";
import { loadFailure } from "@/src/app/components/shared/StateMessage/loadError";
import { queryKeys } from "@/src/hooks/queryKeys";
import { forgetGroup, forgetTrip } from "./refresh";

const TRIP_SCOPES: unknown[] = [queryKeys.expenses.all[0], queryKeys.paymentLogs.all[0], queryKeys.budgets.all[0]];

/**
 * A refetch the server answers with 403 or 404 means the person left the group, or the thing is gone,
 * and the live update saying so was missed. Drop what was cached; TanStack would keep showing it.
 * Only for data that had loaded before, so a page that was never allowed doesn't ask in a loop.
 */
export function dropLostAccess(queryClient: QueryClient, error: unknown, query: Query<unknown, unknown>) {
  if (query.state.data === undefined || loadFailure(error) !== "missing") return;

  const [scope, id] = query.queryKey;
  if (typeof id !== "string") return;
  if (scope === queryKeys.groups.all[0]) {
    forgetGroup(queryClient, id);
  } else if (TRIP_SCOPES.includes(scope)) {
    // One trip going doesn't mean the group did, so the group is only checked again.
    forgetTrip(queryClient, id);
    void queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
  }
}
