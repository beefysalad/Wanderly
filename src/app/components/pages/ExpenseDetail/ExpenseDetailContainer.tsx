"use client";

import { Check, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroup } from "@/src/hooks/useGroups";
import { useSocketGroupUpdates } from "@/src/hooks/useSocketGroupUpdates";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import { BottomSheet } from "../../shared/Kit/BottomSheet";
import { Btn } from "../../shared/Kit/Button";
import { ConfirmSheet } from "../../shared/Kit/ConfirmSheet";
import { SheetItem } from "../../shared/Kit/SheetItem";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { payerIdentity } from "../Expenses/expenseView";
import { ExpenseSlab } from "./components/ExpenseSlab";
import { ExpenseBody } from "./ExpenseBody";
import { shareBox } from "./expenseDetailView";
import { useExpenseActions } from "./useExpenseActions";

interface ExpenseDetailContainerProps {
  groupId: string;
  expenseId: string;
}

/** One expense: who owes what, your share, and how to pay it. */
const ExpenseDetailContainer = ({ groupId, expenseId }: ExpenseDetailContainerProps) => {
  const router = useRouter();
  const { user } = useCurrentUser();
  // Expenses are fetched per trip, so the link carries the trip.
  const tripId = useSearchParams().get("tripId");
  const groupQuery = useGroup(groupId);
  const expensesQuery = useExpenses(tripId);
  const [sheet, setSheet] = useState<"menu" | "delete" | null>(null);
  useSocketGroupUpdates(groupId);

  const userEmail = user?.email || "";
  const group = groupQuery.data?.group;
  const trip = group?.trips?.find((candidate) => candidate.id === tripId);
  const expense = expensesQuery.data?.expenses?.find((candidate) => candidate.id === expenseId);
  const actions = useExpenseActions({ groupId, tripId, expenseId, expense, group, userEmail });

  const back = {
    href: tripId ? `/group/${groupId}/trip/${tripId}?tab=expenses` : `/group/${groupId}`,
    crumb: expense?.description ?? "Expense",
  };

  if (groupQuery.isLoading || (tripId && expensesQuery.isLoading)) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = blockingQuery(groupQuery, expensesQuery);
  if (failed) return <StateCard back={back} variant='error' query={failed} what='this expense' />;

  if (!expense || !group) {
    return (
      <StateCard
        back={back}
        title="We can't find this expense"
        body='It may have been deleted.'
        actionLabel='Go back'
        onAction={() => router.back()}
      />
    );
  }

  const payer = payerIdentity(group, expense.paidBy, userEmail);
  const box = shareBox(expense, userEmail, payer.short);
  const closeSheet = () => setSheet(null);

  return (
    <AppShell
      back={back}
      hero={<ExpenseSlab expense={expense} payerName={payer.isYou ? "you" : payer.name} />}
      right={
        actions.canChange ? (
          <button id='expense-menu' type='button' className='rnd' aria-haspopup='dialog' aria-label='Expense actions' onClick={() => setSheet("menu")}>
            <EllipsisVertical className='ic' />
          </button>
        ) : null
      }
      dock={
        box.canMark && tripId ? (
          <Btn icon={Check} disabled={actions.isSaving} onClick={actions.markMyShare}>
            I&apos;ve paid my {box.amount}
          </Btn>
        ) : null
      }
    >
      <ExpenseBody
        expense={expense}
        group={group}
        userEmail={userEmail}
        linkedActivity={trip?.activities?.find((activity) => activity.id === expense.activityId)}
        actions={actions}
      />
      <BottomSheet open={sheet === "menu"} onClose={closeSheet} label='Expense actions' anchor='expense-menu'>
        <h2>{expense.description}</h2>
        <SheetItem
          icon={Pencil}
          href={`/group/${groupId}/expenses/${expense.id}/edit?tripId=${tripId}`}
          onClick={closeSheet}
        >
          Edit expense
        </SheetItem>
        <SheetItem icon={Trash2} bad onClick={() => setSheet("delete")}>
          Delete expense
        </SheetItem>
      </BottomSheet>
      <ConfirmSheet
        open={sheet === "delete"}
        title='Delete this expense?'
        body={`${expense.description} and everyone's payments for it are removed. This can't be undone.`}
        confirmLabel='Delete expense'
        busy={actions.isDeleting}
        onConfirm={actions.remove}
        onClose={closeSheet}
      />
    </AppShell>
  );
};

export default ExpenseDetailContainer;
