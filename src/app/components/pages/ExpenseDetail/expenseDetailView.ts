import { Banknote, Landmark, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { formatPesoTidy, fromCents, toCents } from "@/src/lib/utils/money";
import type { Expense, Group } from "@/src/shared/types";
import { isUserInvolved, shareOf, stillOwedToPayer } from "../Expenses/expenseStats";
import { payerIdentity } from "../Expenses/expenseView";

export type MemberStatus = "paid" | "confirmed" | "pending" | "rejected" | "unpaid";

export const STATUS_LABEL: Record<MemberStatus, string> = {
  paid: "Paid",
  confirmed: "Confirmed",
  pending: "Pending",
  rejected: "Rejected",
  unpaid: "Unpaid",
};

/** How the payer wants to be paid. */
export const PAYMENT_METHODS: Record<string, { label: string; icon: LucideIcon }> = {
  cash: { label: "Cash", icon: Banknote },
  bank: { label: "Bank transfer", icon: Landmark },
  gcash: { label: "GCash", icon: Smartphone },
  maya: { label: "Maya", icon: Wallet },
};

/** Everyone the expense is split with; an empty split means nobody but the payer. */
export function splitMembers(expense: Expense): string[] {
  const split = expense.splits.map(({ member }) => member);
  // The payer is always part of the list so their row shows "Paid".
  return split.includes(expense.paidBy) ? split : [expense.paidBy, ...split];
}

export function memberStatus(expense: Expense, member: string): MemberStatus {
  if (member === expense.paidBy) return "paid";
  if (expense.paidMembers?.includes(member)) return "confirmed";
  const mapped = expense.paymentStatusMap?.[member];
  if (mapped === "confirmed") return "confirmed";
  if (mapped === "pending" || expense.pendingPayments?.includes(member)) return "pending";
  if (mapped === "rejected") return "rejected";
  return "unpaid";
}

/** How many of the people who owe the payer have paid (confirmed), out of how many owe, and what came back. */
export function paidBack(expense: Expense): { done: number; total: number; share: number; amount: number } {
  const owing = splitMembers(expense).filter((member) => member !== expense.paidBy);
  const paid = owing.filter((member) => memberStatus(expense, member) === "confirmed");
  const cents = paid.reduce((sum, member) => sum + toCents(shareOf(expense, member)), 0);
  return {
    done: paid.length,
    total: owing.length,
    share: owing.length ? paid.length / owing.length : 1,
    amount: fromCents(cents),
  };
}

export interface ShareBox {
  title: string;
  amount: string;
  note: string;
  /** True when "I've paid my share" makes sense. */
  canMark: boolean;
}

/** The amber box on the side: what this expense means for the current user, and what to do about it. */
export function shareBox(expense: Expense, userEmail: string, payerShort: string): ShareBox {
  if (userEmail === expense.paidBy) {
    const left = stillOwedToPayer(expense);
    return {
      title: "You paid",
      amount: formatPesoTidy(expense.amount),
      note: left > 0 ? `${formatPesoTidy(left)} still to come back` : "Everyone has paid you back.",
      canMark: false,
    };
  }
  if (!isUserInvolved(expense, userEmail)) {
    return { title: "Your share", amount: "₱0", note: "You are not in this split.", canMark: false };
  }

  const status = memberStatus(expense, userEmail);
  const notes: Record<MemberStatus, string> = {
    unpaid: `Pay ${payerShort}, then mark it here.`,
    rejected: `${payerShort} didn't get it. Check and try again.`,
    pending: `Waiting for ${payerShort} to confirm.`,
    confirmed: "All settled.",
    paid: "All settled.",
  };
  return {
    title: "Your share",
    amount: formatPesoTidy(shareOf(expense, userEmail)),
    note: notes[status],
    canMark: status === "unpaid" || status === "rejected",
  };
}

export interface OwesRow {
  email: string;
  name: string;
  imageUrl?: string;
  status: MemberStatus;
  /** null for a payer who isn't in the split. */
  share: number | null;
  isYou: boolean;
  /** A guest has no account, so nobody can mark or confirm through the app on their behalf. */
  isGuest: boolean;
}

/** Everyone in the split (and the payer) with their share and payment. */
export function owesRows(
  expense: Expense,
  group: Pick<Group, "memberNames" | "memberMetadata">,
  userEmail: string,
): OwesRow[] {
  return splitMembers(expense).map((email) => {
    const { name, imageUrl, isYou } = payerIdentity(group, email, userEmail);
    return {
      email,
      name,
      imageUrl,
      isYou,
      status: memberStatus(expense, email),
      share: isUserInvolved(expense, email) ? shareOf(expense, email) : null,
      isGuest: expense.splits.find((split) => split.member === email)?.isGuest ?? false,
    };
  });
}
