import { BedDouble, Car, Receipt, Ticket, Utensils, type LucideIcon } from "lucide-react";
import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Expense, Group } from "@/src/shared/types";
import { isExpenseSettled, isUserInvolved, shareOf } from "./expenseStats";

export type CategoryKey = "food" | "accommodation" | "transport" | "activities" | "other";

/** In the order the forms offer them. */
export const CATEGORY_STYLE: Record<CategoryKey, { label: string; icon: LucideIcon; color: string }> = {
  food: { label: "Food", icon: Utensils, color: "#fb923c" },
  accommodation: { label: "Accommodation", icon: BedDouble, color: "#38bdf8" },
  transport: { label: "Transport", icon: Car, color: "#a78bfa" },
  activities: { label: "Activities", icon: Ticket, color: "#fbbf24" },
  other: { label: "Other", icon: Receipt, color: "#94a3b8" },
};

/** The categories as options for a row of pills. */
export const CATEGORY_OPTIONS = (Object.keys(CATEGORY_STYLE) as CategoryKey[]).map((value) => ({
  value,
  ...CATEGORY_STYLE[value],
}));

/** Maps the stored category (any case, "transportation" or "transport") onto one of the five. */
export function categoryKey(category?: string): CategoryKey {
  const key = (category ?? "").toLowerCase();
  if (key === "transportation") return "transport";
  return key in CATEGORY_STYLE ? (key as CategoryKey) : "other";
}

/** "due" when you still owe, "ok" when everything is paid back. */
export type StatusTone = "due" | "ok" | undefined;

/** The line under an expense's amount: what this expense means for you. */
export function expenseStatusLine(
  expense: Expense,
  userEmail: string,
  payerShort: string,
): { text: string; tone: StatusTone } {
  if (isExpenseSettled(expense)) return { text: "Settled", tone: "ok" };

  // The payer, and a guest looking in, see how many have paid.
  if (expense.paidBy === userEmail || !userEmail) {
    const isIn = (member: string) => member === expense.paidBy || !!expense.paidMembers?.includes(member);
    const done = expense.splits.filter(({ member }) => isIn(member)).length;
    return { text: `${done} of ${expense.splits.length} in`, tone: undefined };
  }
  if (!isUserInvolved(expense, userEmail)) return { text: "Not in split", tone: undefined };
  if (expense.paidMembers?.includes(userEmail)) return { text: "You paid", tone: undefined };
  if (expense.pendingPayments?.includes(userEmail)) return { text: `Waiting on ${payerShort}`, tone: undefined };
  return { text: `You owe ${formatPesoTidy(shareOf(expense, userEmail))}`, tone: "due" };
}

export interface CategorySpend {
  key: CategoryKey;
  label: string;
  amount: number;
  /** Share of the whole trip's spending, 0–100. */
  percent: number;
  /** Bar length relative to the biggest category, 0–100. */
  relative: number;
}

/** Total spending per category, biggest first. */
export function spendingByCategory(expenses: Expense[]): CategorySpend[] {
  const totals = new Map<CategoryKey, number>();
  for (const expense of expenses) {
    const key = categoryKey(expense.category);
    totals.set(key, (totals.get(key) ?? 0) + expense.amount);
  }

  const grand = [...totals.values()].reduce((sum, amount) => sum + amount, 0) || 1;
  const max = Math.max(1, ...totals.values());
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, amount]) => ({
      key,
      label: CATEGORY_STYLE[key].label,
      amount,
      percent: Math.round((amount / grand) * 100),
      relative: (amount / max) * 100,
    }));
}

/** The name and photo to show for a payer, who may be a member's email or a free-text name. */
export function payerIdentity(group: Pick<Group, "memberNames" | "memberMetadata">, paidBy: string, userEmail: string) {
  const isYou = paidBy === userEmail;
  const name =
    group.memberNames?.[paidBy] || group.memberMetadata?.[paidBy]?.name || (paidBy.includes("@") ? paidBy.split("@")[0] : paidBy);
  return { key: paidBy, name, short: isYou ? "You" : name.split(" ")[0], imageUrl: group.memberMetadata?.[paidBy]?.imageUrl, isYou };
}
