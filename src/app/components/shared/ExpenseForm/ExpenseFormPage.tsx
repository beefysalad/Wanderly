"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroup } from "@/src/hooks/useGroups";
import { AppShell } from "../AppShell/AppShell";
import { FormPage } from "../AppShell/FormPage";
import { StateCard } from "../AppShell/StateCard";
import LoadingState from "../LoadingState";
import { blockingQuery } from "../StateMessage/loadError";
import ExpenseForm from "./index";

/** The page around the expense form, for adding (no `expenseId`) and editing. The trip is in `?tripId=`. */
export function ExpenseFormPage({ groupId, expenseId }: { groupId: string; expenseId?: string }) {
  const router = useRouter();
  const tripId = useSearchParams().get("tripId");
  const groupQuery = useGroup(groupId);
  const expensesQuery = useExpenses(expenseId ? tripId : null);
  const group = groupQuery.data?.group;
  const trip = group?.trips?.find((candidate) => candidate.id === tripId);
  const expense = expenseId ? expensesQuery.data?.expenses?.find(({ id }) => id === expenseId) : undefined;

  const listHref = tripId ? `/group/${groupId}/trip/${tripId}?tab=expenses` : `/group/${groupId}`;
  const back = {
    href: expenseId && tripId ? `/group/${groupId}/expenses/${expenseId}?tripId=${tripId}` : listHref,
    crumb: trip?.name ?? "Expenses",
  };

  if (groupQuery.isLoading || (expenseId && expensesQuery.isLoading)) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = expenseId ? blockingQuery(groupQuery, expensesQuery) : blockingQuery(groupQuery);
  if (failed) return <StateCard back={back} variant='error' query={failed} what='this expense' />;

  if (!group || !tripId || !trip || (expenseId && !expense)) {
    return (
      <StateCard
        back={back}
        title={!group ? "We can't find this group" : !trip ? "We can't find this trip" : "We can't find this expense"}
        body={tripId ? "It may have been deleted." : "Open this page from a trip's expenses."}
        actionLabel='Go back'
        onAction={() => router.back()}
      />
    );
  }

  return (
    <FormPage back={back} title={expense ? "Edit expense" : "Add expense"}>
      <ExpenseForm
        tripId={tripId}
        groupId={groupId}
        group={group}
        activities={trip.activities}
        expense={expense}
        onSuccess={() => router.push(listHref)}
      />
    </FormPage>
  );
}
