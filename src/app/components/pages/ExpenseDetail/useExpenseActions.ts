import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useConfirmPayment, useDeleteExpense, useMarkPaid, useUndoGuestPayment } from "@/src/hooks/useExpenses";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Expense, Group } from "@/src/shared/types";

interface UseExpenseActionsOptions {
  groupId: string;
  tripId: string | null;
  expenseId: string;
  /** Undefined while loading; nothing is allowed until then. */
  expense?: Expense;
  group?: Pick<Group, "createdBy" | "createdByEmail">;
  userEmail: string;
}

/** What the current user may do with an expense, and the mutations behind it. */
export function useExpenseActions({ groupId, tripId, expenseId, expense, group, userEmail }: UseExpenseActionsOptions) {
  const router = useRouter();
  const deleteExpense = useDeleteExpense(tripId, expenseId, groupId);
  const markPaid = useMarkPaid(tripId, expenseId, groupId);
  const undoPayment = useUndoGuestPayment(tripId, expenseId, groupId);
  const confirmPayment = useConfirmPayment(tripId, expenseId, groupId);

  const report = (done: string, failed: string) => ({
    onSuccess: () => void toast.success(done),
    onError: (error: Error) => void toast.error(apiErrorMessage(error, failed)),
  });

  // These mirror the server's rules. The creator or payer may record a guest's payment and, for a payer
  // without an account, confirm on their behalf; the group owner may also change the expense.
  const isPayer = !!userEmail && expense?.paidBy === userEmail;
  const isCreator = !!userEmail && expense?.createdBy?.email === userEmail;
  const isGroupOwner = !!userEmail && (group?.createdByEmail === userEmail || group?.createdBy === userEmail);
  const canRecordGuestPayments = isPayer || isCreator;

  return {
    canChange: isPayer || isCreator || isGroupOwner,
    canRecordGuestPayments,
    canConfirm: isPayer || (!!expense?.paidByIsGuest && canRecordGuestPayments),
    isSaving: markPaid.isPending || undoPayment.isPending || confirmPayment.isPending,
    isDeleting: deleteExpense.isPending,
    markMyShare: () => markPaid.mutate(userEmail, report("Marked as paid", "Failed to update status")),
    recordGuestPayment: (member: string) =>
      markPaid.mutate(member, report("Payment recorded", "Failed to record payment")),
    undoGuestPayment: (member: string) =>
      undoPayment.mutate(member, report("Payment reversed", "Failed to reverse payment")),
    confirm: (memberEmail: string, status: "confirmed" | "rejected") =>
      confirmPayment.mutate({ memberEmail, status }, report(`Payment ${status}`, "Failed to update payment status")),
    remove: () =>
      deleteExpense.mutate(undefined, {
        onSuccess: () => {
          toast.success("Expense deleted successfully");
          router.back();
        },
        onError: (error) => void toast.error(apiErrorMessage(error, "Failed to delete expense")),
      }),
  };
}

export type ExpenseActions = ReturnType<typeof useExpenseActions>;
