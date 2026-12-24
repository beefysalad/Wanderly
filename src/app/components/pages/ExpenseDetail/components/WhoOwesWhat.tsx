import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Expense } from "@/src/shared/types";
import { Bar } from "../../../shared/Kit/Bar";
import { Btn } from "../../../shared/Kit/Button";
import { cssVars } from "../../../shared/Kit/cssVars";
import { UserAvatar } from "../../../shared/UserAvatar";
import { STATUS_LABEL, paidBack, type OwesRow } from "../expenseDetailView";
import type { ExpenseActions } from "../useExpenseActions";

interface WhoOwesWhatProps {
  expense: Expense;
  rows: OwesRow[];
  /** Left out for a read-only viewer. */
  actions?: ExpenseActions;
}

/** How much has come back, and each person's share and where their payment stands. */
export function WhoOwesWhat({ expense, rows, actions }: WhoOwesWhatProps) {
  const { done, total, share, amount } = paidBack(expense);

  const buttons = (row: OwesRow) => {
    if (actions?.canConfirm && row.status === "pending") {
      return (
        <span className='row'>
          <Btn small disabled={actions.isSaving} onClick={() => actions.confirm(row.email, "confirmed")}>
            Confirm
          </Btn>
          <Btn small tone='line' disabled={actions.isSaving} onClick={() => actions.confirm(row.email, "rejected")}>
            Reject
          </Btn>
        </span>
      );
    }
    if (actions?.canRecordGuestPayments && row.isGuest && row.status !== "paid") {
      const recorded = row.status === "confirmed";
      return (
        <Btn
          small
          tone='line'
          disabled={actions.isSaving}
          onClick={() => (recorded ? actions.undoGuestPayment(row.email) : actions.recordGuestPayment(row.email))}
        >
          {recorded ? "Undo" : "Record payment"}
        </Btn>
      );
    }
    return null;
  };

  return (
    <div>
      <div className='cover'>
        <div className='sh'>
          <h2>{total ? `${done} of ${total} paid back` : "Not split with anyone"}</h2>
          <b>{formatPesoTidy(amount)}</b>
        </div>
        <Bar id={`paid:${expense.id}`} share={share} color='#34d399' />
      </div>
      <div className='list own'>
        {rows.map((row, index) => {
          const action = buttons(row);
          return (
            <div key={row.email} className='orow' style={cssVars({ i: index })}>
              <UserAvatar name={row.name} colorKey={row.email} imageUrl={row.imageUrl} />
              <span>
                <strong>{row.isYou ? "You" : row.name}</strong>
                <small>{row.share === null ? "Not in split" : `${formatPesoTidy(row.share)} share`}</small>
              </span>
              {action}
              {action && row.status === "pending" ? null : (
                <span key={row.status} className={`stamp st-${row.status}`}>
                  {STATUS_LABEL[row.status]}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
