"use client";

import { useRouter } from "next/navigation";
import { useBudgets } from "@/src/hooks/useBudgets";
import { useGroup } from "@/src/hooks/useGroups";
import { AppShell } from "../../shared/AppShell/AppShell";
import { FormPage } from "../../shared/AppShell/FormPage";
import { StateCard } from "../../shared/AppShell/StateCard";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import BudgetForm from "./BudgetForm";

interface BudgetFormPageProps {
  groupId: string;
  tripId: string;
  /** The item being edited; leave out to add one. */
  budgetId?: string;
  onSaved: () => void;
  onDeleted?: () => void;
}

/** The page around the budget form, for adding and editing. */
export function BudgetFormPage({ groupId, tripId, budgetId, onSaved, onDeleted }: BudgetFormPageProps) {
  const router = useRouter();
  const groupQuery = useGroup(groupId);
  const budgetsQuery = useBudgets(tripId);
  const trip = groupQuery.data?.group?.trips?.find((candidate) => candidate.id === tripId);
  const budget = budgetId ? budgetsQuery.data?.budgets?.find((candidate) => candidate.id === budgetId) : undefined;
  const back = { href: `/group/${groupId}/trip/${tripId}?tab=budget`, crumb: trip?.name ?? "Budget" };

  if (groupQuery.isLoading || (budgetId && budgetsQuery.isLoading)) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = budgetId ? blockingQuery(groupQuery, budgetsQuery) : blockingQuery(groupQuery);
  if (failed) return <StateCard back={back} variant='error' query={failed} what='this budget' />;

  if (!trip || (budgetId && !budget)) {
    return (
      <StateCard
        back={back}
        title={trip ? "We can't find this item" : "We can't find this trip"}
        body='It may have been deleted.'
        actionLabel='Go back'
        onAction={() => router.back()}
      />
    );
  }

  return (
    <FormPage back={back} title={budget ? "Edit item" : "Budget item"} lead='What do you expect to spend?'>
      <BudgetForm
        tripId={tripId}
        groupId={groupId}
        activities={trip.activities || []}
        budget={budget}
        onSaved={onSaved}
        onDeleted={onDeleted}
      />
    </FormPage>
  );
}
