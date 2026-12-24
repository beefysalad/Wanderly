import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Expense } from "@/src/shared/types";
import { Bar } from "../../../shared/Kit/Bar";
import { cssVars } from "../../../shared/Kit/cssVars";
import { CATEGORY_STYLE, spendingByCategory } from "../expenseView";

/** Spending per category, each bar as long as its share of the biggest one. */
export function CategoryBars({ tripId, expenses }: { tripId: string; expenses: Expense[] }) {
  const rows = spendingByCategory(expenses);
  if (rows.length === 0) return <p className='mute'>Nothing to break down yet.</p>;

  return (
    <div className='bars'>
      {rows.map((row, index) => (
        <div key={row.key} style={cssVars({ i: index })}>
          <span>
            {row.label} <small>{row.percent}%</small>
          </span>
          <b>{formatPesoTidy(row.amount)}</b>
          <Bar id={`category:${tripId}:${row.key}`} share={row.relative / 100} color={CATEGORY_STYLE[row.key].color} />
        </div>
      ))}
    </div>
  );
}
