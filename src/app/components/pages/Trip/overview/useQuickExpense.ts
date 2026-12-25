import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useCreateExpense } from "@/src/hooks/useExpenses";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { formatPesoTidy } from "@/src/lib/utils/money";
import { expensePayload } from "../../../shared/ExpenseForm/expensePayload";
import { dayKey } from "../tripView";

const quickExpenseSchema = z.object({
  amount: z.string().refine((amount) => Number(amount) > 0, "Enter how much it was"),
  description: z.string().trim().min(1, "Say what it was for").max(500),
});

interface QuickExpenseArgs {
  tripId: string;
  groupId: string;
  paidBy: string;
  splitWith: string[];
  onSaved: () => void;
}

/** An expense from just an amount and what it was for: you paid, today, split between the people on the trip. */
export function useQuickExpense({ tripId, groupId, paidBy, splitWith, onSaved }: QuickExpenseArgs) {
  const createExpense = useCreateExpense(tripId, groupId);
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(quickExpenseSchema),
    defaultValues: { amount: "", description: "" },
  });

  const save = handleSubmit(async ({ amount, description }) => {
    try {
      await createExpense.mutateAsync(
        expensePayload({
          amount,
          description,
          paidBy,
          splitWith,
          date: dayKey(new Date()),
          category: "other",
          paymentMethod: "",
        }),
      );
      toast.success(`${formatPesoTidy(Number(amount))} for ${description} added`);
      reset();
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Couldn't save that expense. Please try again."));
    }
  });

  return { register, save, errors: formState.errors, isSaving: formState.isSubmitting };
}
