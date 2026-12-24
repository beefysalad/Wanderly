"use client";

import { Plus } from "lucide-react";
import { useBudgets } from "@/src/hooks/useBudgets";
import { useExpenses } from "@/src/hooks/useExpenses";
import { BtnLink } from "../../shared/Kit/Button";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { BudgetGauges } from "./components/BudgetGauges";
import { BudgetRow } from "./components/BudgetRow";

/** The Budget tab of a trip: planned, booked and spent, and the list of planned items. */
const BudgetComponent = ({ groupId, tripId }: { groupId: string; tripId: string }) => {
  const budgetsQuery = useBudgets(tripId);
  const expensesQuery = useExpenses(tripId);
  const addHref = `/group/${groupId}/trip/${tripId}/budget/add`;

  if (budgetsQuery.isLoading || expensesQuery.isLoading) return <LoadingState />;
  const failed = blockingQuery(budgetsQuery, expensesQuery);
  if (failed) return <StateMessage variant='error' query={failed} what="this trip's budget" />;

  const budgets = budgetsQuery.data?.budgets || [];
  if (budgets.length === 0) {
    return (
      <EmptyCard
        scheme='amber'
        title='No budget yet'
        body='List what you expect to spend. Wanderly compares it with what you really spend.'
      >
        <BtnLink href={addHref}>Add the first item</BtnLink>
      </EmptyCard>
    );
  }

  return (
    <>
      <BudgetGauges tripId={tripId} budgets={budgets} expenses={expensesQuery.data?.expenses || []} />
      <div className='sh sec'>
        <h2>Planned items</h2>
        <BtnLink href={addHref} icon={Plus} small>
          Add item
        </BtnLink>
      </div>
      <div className='list'>
        {budgets.map((budget, index) => (
          <BudgetRow key={budget.id} budget={budget} groupId={groupId} tripId={tripId} index={index} />
        ))}
      </div>
    </>
  );
};

export default BudgetComponent;
