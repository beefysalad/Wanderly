import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCreateBudget, useDeleteBudget, useUpdateBudget } from "@/src/hooks/useBudgets";
import { logger } from "@/src/lib/logger";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Budget } from "@/src/shared/types";
import { categoryKey } from "../Expenses/expenseView";
import { budgetSchema, type TBudgetSchema } from "./budgetSchema";

const toFormValues = (budget?: Budget): TBudgetSchema => ({
  amount: budget?.amount.toString() ?? "",
  description: budget?.description || "",
  category: categoryKey(budget?.category),
  activityId: budget?.activityId || "",
  isBooked: budget?.isBooked ?? false,
});

interface UseBudgetFormOptions {
  tripId: string;
  groupId: string;
  /** The budget being edited; leave out to create one. */
  budget?: Budget;
  onSaved: () => void;
  onDeleted?: () => void;
}

export function useBudgetForm({ tripId, groupId, budget, onSaved, onDeleted }: UseBudgetFormOptions) {
  const createBudget = useCreateBudget(tripId, groupId);
  const updateBudget = useUpdateBudget(tripId, budget?.id || "", groupId);
  const deleteBudget = useDeleteBudget(tripId, groupId);
  const form = useForm<TBudgetSchema>({
    resolver: zodResolver(budgetSchema),
    defaultValues: toFormValues(),
  });
  const { reset } = form;

  useEffect(() => {
    if (budget) reset(toFormValues(budget));
  }, [budget, reset]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const save = budget ? updateBudget : createBudget;
      await save.mutateAsync({ ...values, amount: Number(values.amount) });
      onSaved();
    } catch (error) {
      logger.error("Failed to save budget", error);
      toast.error(apiErrorMessage(error, "Couldn't save that item. Please try again."));
    }
  });

  const remove = () => {
    if (!budget) return;
    deleteBudget.mutate(budget.id, {
      onSuccess: () => onDeleted?.(),
      onError: (error) => toast.error(apiErrorMessage(error, "Failed to delete budget item")),
    });
  };

  return { form, onSubmit, remove, isDeleting: deleteBudget.isPending };
}
