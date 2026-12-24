import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/hooks/queryKeys";
import type { Expense, Group } from "@/src/shared/types";

/** The group as this browser has it: the member's copy, or the guest's. */
export function cachedGroup(queryClient: QueryClient, groupId: string): Group | undefined {
  return (
    queryClient.getQueryData<{ group: Group }>(queryKeys.groups.detail(groupId))?.group ??
    queryClient.getQueryData<Group>(queryKeys.groups.guest(groupId))
  );
}

export function cachedExpense(queryClient: QueryClient, tripId: string, expenseId: string) {
  return queryClient
    .getQueryData<{ expenses: Expense[] }>(queryKeys.expenses.trip(tripId))
    ?.expenses.find((expense) => expense.id === expenseId);
}
