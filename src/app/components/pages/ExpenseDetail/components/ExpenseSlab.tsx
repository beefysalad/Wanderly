import { cn } from "@/src/lib/utils";
import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Expense } from "@/src/shared/types";
import { AnimatedNumber } from "../../../shared/Kit/AnimatedNumber";
import { Slab } from "../../../shared/Kit/Hero";
import { CATEGORY_STYLE, categoryKey } from "../../Expenses/expenseView";

/** The top of an expense page: category and date, the amount, what for and who paid. */
export function ExpenseSlab({ expense, payerName }: { expense: Expense; payerName: string }) {
  const { label, icon } = CATEGORY_STYLE[categoryKey(expense.category)];
  const date = new Date(expense.date).toLocaleDateString("en-US", { month: "long", day: "numeric" });

  return (
    <Slab color='#fbbf24' icon={icon}>
      <p>
        {label}, {date}
      </p>
      <h1 className={cn("big", formatPesoTidy(expense.amount).length > 8 && "md")}>
        <AnimatedNumber id={`expense:${expense.id}`} value={expense.amount} format={formatPesoTidy} />
      </h1>
      <p className='tm'>
        {expense.description}, paid by {payerName}
      </p>
    </Slab>
  );
}
