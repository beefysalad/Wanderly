import { Link2 } from "lucide-react";
import Link from "next/link";
import type { Activity, Expense, Group } from "@/src/shared/types";
import { payerIdentity } from "../Expenses/expenseView";
import { PayWith } from "./components/PayWith";
import { WhoOwesWhat } from "./components/WhoOwesWhat";
import { owesRows, shareBox } from "./expenseDetailView";
import type { ExpenseActions } from "./useExpenseActions";

interface ExpenseBodyProps {
  expense: Expense;
  group: Pick<Group, "memberNames" | "memberMetadata">;
  /** Empty for a guest. */
  userEmail: string;
  linkedActivity?: Activity;
  /** Left out for a guest, who only looks. */
  actions?: ExpenseActions;
}

/** Everyone's share and payment, and on the side your own share and how to pay. */
export function ExpenseBody({ expense, group, userEmail, linkedActivity, actions }: ExpenseBodyProps) {
  const payer = payerIdentity(group, expense.paidBy, userEmail);
  const box = shareBox(expense, userEmail, payer.short);
  const base = `${actions ? "" : "/guest"}/group/${expense.groupId}/trip/${expense.tripId}`;

  return (
    <div className='xgrid'>
      <WhoOwesWhat expense={expense} rows={owesRows(expense, group, userEmail)} actions={actions} />
      <div>
        {actions ? (
          <div className='sharebox'>
            <span>{box.title}</span>
            <b>{box.amount}</b>
            <small>{box.note}</small>
          </div>
        ) : null}
        <PayWith expense={expense} heading={payer.isYou ? "People pay you with" : `Pay ${payer.short} with`} />
        {linkedActivity ? (
          <Link className='addrow' href={`${base}/activities/${linkedActivity.id}`}>
            <Link2 className='ic' />
            Linked to {linkedActivity.title}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
