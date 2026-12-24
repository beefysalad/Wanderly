import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Budget, Expense } from "@/src/shared/types";
import { AnimatedNumber } from "../../../shared/Kit/AnimatedNumber";
import { Bar } from "../../../shared/Kit/Bar";
import { budgetGauges } from "../budgetView";

/** Planned, booked and spent as three bars, and how much of the plan is left. */
export function BudgetGauges({ tripId, budgets, expenses }: { tripId: string; budgets: Budget[]; expenses: Expense[] }) {
  const { gauges, left } = budgetGauges(budgets, expenses);

  return (
    <div className='gauge'>
      {gauges.map(({ label, amount, share, color }) => (
        <div key={label}>
          <span>{label}</span>
          <b>
            <AnimatedNumber id={`budget:${tripId}:${label}`} value={amount} format={formatPesoTidy} />
          </b>
          <Bar id={`budget:${tripId}:${label}`} share={share} color={color} />
        </div>
      ))}
      <p>{left < 0 ? `${formatPesoTidy(-left)} over the plan.` : `${formatPesoTidy(left)} left of the plan.`}</p>
    </div>
  );
}
