"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useExpenses, usePaymentLogs } from "@/src/hooks/useExpenses";
import { useGroup, useGroupAsGuest } from "@/src/hooks/useGroups";
import { MoneyField } from "../../shared/Cards/MoneyField";
import { BtnLink } from "../../shared/Kit/Button";
import { Chips, type ChipOption } from "../../shared/Kit/ChipField";
import { EmptyCard } from "../../shared/Kit/EmptyCard";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { CategoryBars } from "./components/CategoryBars";
import { ExpenseRow } from "./components/ExpenseRow";
import { PaymentHistory } from "./components/PaymentHistory";
import { calculateUnsettledStats, filterExpensesForView, partitionExpenses, type ExpensesView } from "./expenseStats";

interface ExpensesComponentProps {
  groupId: string;
  tripId: string;
  /** Someone peeking in with a group code: read-only, and the rows open the guest expense page. */
  guest?: boolean;
}

/** The Expenses tab of a trip: totals, filters, the list, a category breakdown and the payment history. */
const ExpensesComponent = ({ groupId, tripId, guest = false }: ExpensesComponentProps) => {
  const memberGroupQuery = useGroup(guest ? null : groupId);
  const guestGroupQuery = useGroupAsGuest(guest ? groupId : null);
  const expensesQuery = useExpenses(tripId);
  const { data: paymentLogsData, isLoading: loadingLogs } = usePaymentLogs(tripId);
  const { user } = useCurrentUser();
  const [view, setView] = useState<ExpensesView>("all");

  // Real-time updates for this group are subscribed once by the page container
  // (Trip/GuestTrip) that renders this tab. See useSocketGroupUpdates for why a
  // second subscription here would double every toast and churn the socket room.

  const groupQuery = guest ? guestGroupQuery : memberGroupQuery;
  const group = (guest ? guestGroupQuery.data : memberGroupQuery.data?.group) || null;
  const expenses = expensesQuery.data?.expenses || [];
  // A guest may also be signed in; here they only look, so nothing is "theirs".
  const email = guest ? "" : user?.email || "";

  if (groupQuery.isLoading || expensesQuery.isLoading) return <LoadingState />;
  const failed = blockingQuery(groupQuery, expensesQuery);
  if (failed) {
    return (
      <StateMessage
        variant='error'
        query={failed}
        what="this trip's expenses"
        signInHref={guest ? "/guest/join" : undefined}
      />
    );
  }
  if (!group) return <p className='mute'>This trip couldn&apos;t be found.</p>;

  const partitions = partitionExpenses(expenses, email);
  const { youOwe, youAreOwed } = calculateUnsettledStats(partitions.unsettled, email);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const shown = filterExpensesForView(view, expenses, partitions);
  const addHref = `/group/${groupId}/expenses/add?tripId=${tripId}`;

  const views: ChipOption<ExpensesView>[] = [
    { value: "all", label: "All", count: expenses.length },
    // Both lists and the two amounts below are the viewer's own, and a guest has none.
    ...(guest
      ? []
      : [
          { value: "unsettled" as const, label: "Unsettled", count: partitions.unsettled.length },
          { value: "settled" as const, label: "Settled", count: partitions.settled.length },
        ]),
    { value: "analysis", label: "Analysis" },
    { value: "logs", label: "History" },
  ];

  const list = () => {
    if (view === "logs") {
      return <PaymentHistory group={group} paymentLogs={paymentLogsData?.paymentLogs || []} isLoading={loadingLogs} />;
    }
    if (view === "analysis") return <CategoryBars tripId={tripId} expenses={expenses} />;
    if (expenses.length === 0) {
      return (
        <EmptyCard
          scheme='emerald'
          title='Nobody has paid for anything yet'
          body={guest ? "Expenses show up here once someone adds one." : "Add the first expense and Wanderly splits it."}
        >
          {guest ? null : <BtnLink href={addHref}>Add expense</BtnLink>}
        </EmptyCard>
      );
    }
    if (shown.length === 0) return <p className='mute'>Nothing here.</p>;
    return (
      <div className='list'>
        {shown.map((expense, index) => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            group={group}
            userEmail={email}
            index={index}
            href={`${guest ? "/guest" : ""}/group/${groupId}/expenses/${expense.id}?tripId=${tripId}`}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <div className='split2'>
        {guest ? null : (
          <>
            <MoneyField id={`owe:${tripId}`} label='You owe' amount={youOwe} tone='f-orange' index={0} />
            <MoneyField id={`owed:${tripId}`} label="You're owed" amount={youAreOwed} tone='f-paper' index={1} />
          </>
        )}
        <MoneyField id={`total:${tripId}`} label='Trip total' amount={total} tone='f-deep' index={2} />
      </div>
      <div className='sh sec'>
        <Chips options={views} value={view} onChange={setView} />
        {guest ? null : (
          <BtnLink href={addHref} icon={Plus} small>
            Add expense
          </BtnLink>
        )}
      </div>
      {list()}
    </>
  );
};

export default ExpensesComponent;
