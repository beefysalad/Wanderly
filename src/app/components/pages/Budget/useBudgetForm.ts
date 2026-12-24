import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useCreateBudget, useUpdateBudget } from "@/src/hooks/useBudgets";
import { logger } from "@/src/lib/logger";
import type { Budget } from "@/src/shared/types";
import { budgetSchema, type TBudgetSchema } from "./budgetSchema";

const toFormValues = (budget?: Budget): TBudgetSchema => ({
  amount: budget?.amount.toString() ?? "",
  description: budget?.description || "",
  category: budget?.category || "other",
  activityId: budget?.activityId || "",
  isBooked: budget?.isBooked ?? false,
});

interface UseBudgetFormOptions {
  tripId: string;
  groupId: string;
  /** The budget being edited; leave out to create one. */
  budget?: Budget;
  onSaved: () => void;
}

export function useBudgetForm({ tripId, groupId, budget, onSaved }: UseBudgetFormOptions) {
  const createBudget = useCreateBudget(tripId, groupId);
  const updateBudget = useUpdateBudget(tripId, budget?.id || "", groupId);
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
    }
  });

  return { form, onSubmit };
}
