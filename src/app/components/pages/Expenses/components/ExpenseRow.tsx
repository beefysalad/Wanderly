import Link from "next/link";
import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Expense, Group } from "@/src/shared/types";
import { cssVars } from "../../../shared/Kit/cssVars";
import { CATEGORY_STYLE, categoryKey, expenseStatusLine, payerIdentity } from "../expenseView";

interface ExpenseRowProps {
  expense: Expense;
  group: Pick<Group, "memberNames" | "memberMetadata">;
  /** Empty for a guest. */
  userEmail: string;
  href: string;
  index: number;
}

/** One expense: what for, who paid, the amount, and what it means for you. */
export function ExpenseRow({ expense, group, userEmail, href, index }: ExpenseRowProps) {
  const payer = payerIdentity(group, expense.paidBy, userEmail);
  const status = expenseStatusLine(expense, userEmail, payer.short);
  const { icon: Icon, color } = CATEGORY_STYLE[categoryKey(expense.category)];
  const date = new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <Link className='erow' href={href} style={cssVars({ i: index, c: color })}>
      <span className='ci'>
        <Icon className='ic' />
      </span>
      <span className='et'>
        <strong>{expense.description}</strong>
        <small>
          {payer.short} paid, {date}
        </small>
      </span>
      <span className='ea'>
        <b>{formatPesoTidy(expense.amount)}</b>
        <small className={status.tone}>{status.text}</small>
      </span>
    </Link>
  );
}
