"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroupAsGuest } from "@/src/hooks/useGroups";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { ExpenseSlab } from "../ExpenseDetail/components/ExpenseSlab";
import { ExpenseBody } from "../ExpenseDetail/ExpenseBody";
import { payerIdentity } from "../Expenses/expenseView";

interface GuestExpenseDetailContainerProps {
  groupId: string;
  expenseId: string;
}

const GuestExpenseDetailContainer = ({ groupId, expenseId }: GuestExpenseDetailContainerProps) => {
  const router = useRouter();
  const tripId = useSearchParams().get("tripId");
  const groupQuery = useGroupAsGuest(groupId);
  const expensesQuery = useExpenses(tripId);

  const group = groupQuery.data;
  const trip = group?.trips?.find((candidate) => candidate.id === tripId);
  const expense = expensesQuery.data?.expenses?.find((candidate) => candidate.id === expenseId);
  const back = {
    href: tripId ? `/guest/group/${groupId}/trip/${tripId}?tab=expenses` : `/guest/group/${groupId}`,
    crumb: expense?.description ?? "Expense",
  };

  const isLoading = groupQuery.isLoading || (!!tripId && expensesQuery.isLoading);
  const failed = blockingQuery(groupQuery, expensesQuery);

  if (isLoading || failed || !expense || !group) {
    return (
      <GuestShell group={group} back={back}>
        {isLoading ? (
          <LoadingState />
        ) : failed ? (
          <StateMessage variant='error' query={failed} what='this expense' signInHref='/guest/join' />
        ) : (
          <StateMessage
            title="We can't find this expense"
            body='It may have been deleted.'
            actionLabel='Go back'
            onAction={() => router.back()}
          />
        )}
      </GuestShell>
    );
  }

  return (
    <GuestShell
      group={group}
      back={back}
      hero={<ExpenseSlab expense={expense} payerName={payerIdentity(group, expense.paidBy, "").name} />}
    >
      <ExpenseBody
        expense={expense}
        group={group}
        userEmail=''
        linkedActivity={trip?.activities?.find((activity) => activity.id === expense.activityId)}
      />
    </GuestShell>
  );
};

export default GuestExpenseDetailContainer;
