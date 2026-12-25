import { fromCents, toCents } from "@/src/lib/utils/money";
import type { Expense } from "@/src/shared/types";
import { dateInputValue } from "../tripView";

/** What was spent on a day ("YYYY-MM-DD"), by everyone. */
export function spentOn(expenses: Expense[], day: string): number {
  return fromCents(
    expenses.filter(({ date }) => dateInputValue(date) === day).reduce((sum, { amount }) => sum + toCents(amount), 0),
  );
}
