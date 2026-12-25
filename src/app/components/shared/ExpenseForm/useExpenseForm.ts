import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { logger } from "@/src/lib/logger";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { useCreateExpense, useUpdateExpense } from "@/src/hooks/useExpenses";
import { dayKey } from "@/src/app/components/pages/Trip/tripView";
import type { Expense } from "@/src/shared/types";
import { expensePayload } from "./expensePayload";
import { expenseSchema, type TExpenseSchema } from "./expenseSchema";

/** Details, Split, Payment. */
export const EXPENSE_STEPS = ["Details", "Split", "Payment"];
const LAST_STEP = EXPENSE_STEPS.length;

interface IUseExpenseFormArgs {
  tripId: string;
  groupId: string;
  members: string[];
  /** Who a new expense is split between at first: the ones going. Can be nobody. */
  tripMembers: string[];
  /** The person filling it in, offered first as the payer. */
  userEmail: string;
  initialData?: Expense;
  onSuccess: () => void;
}

export function useExpenseForm({
  tripId,
  groupId,
  members,
  tripMembers,
  userEmail,
  initialData,
  onSuccess,
}: IUseExpenseFormArgs) {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const splitChosen = useRef(!!initialData);

  const createExpenseMutation = useCreateExpense(tripId, groupId);
  const updateExpenseMutation = useUpdateExpense(tripId, initialData?.id || "", groupId);

  const form = useForm<TExpenseSchema>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      accountName: "",
      accountNumber: "",
      amount: "",
      bankName: "",
      category: "food",
      date: dayKey(new Date()),
      description: "",
      paidBy: members.includes(userEmail) ? userEmail : members[0] || "",
      paymentMethod: "",
      qrImage: "",
      splitWith: tripMembers,
      activityId: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        accountName: initialData.accountName || "",
        accountNumber: initialData.accountNumber || "",
        amount: initialData.amount.toString(),
        bankName: initialData.bankName || "",
        category: initialData.category || "other",
        date: new Date(initialData.date).toISOString().split("T")[0],
        description: initialData.description,
        paidBy: initialData.paidBy,
        paymentMethod: initialData.paymentMethod || "",
        qrImage: initialData.qrImage || "",
        splitWith: initialData.splitWith || [],
        activityId: initialData.activityId || "",
      });
    }
  }, [initialData, form, members]);

  const handleNext = async () => {
    const fieldsToValidate =
      currentStep === 1
        ? ["date", "paidBy", "amount", "description", "category"]
        : currentStep === 2
          ? ["splitWith"]
          : ["accountNumber"]; // Partial validation for step 3 if needed

    // @ts-expect-error - Trigger validation for specific fields
    const isValid = await form.trigger(fieldsToValidate);

    // Nobody was picked to start with, so an empty split is an oversight rather than a choice.
    if (currentStep === 2 && !initialData && tripMembers.length === 0 && form.getValues("splitWith").length === 0) {
      form.setError("splitWith", { message: "Pick at least one person" });
      return;
    }

    if (isValid && currentStep < LAST_STEP) {
      // Answers can change until the split is on screen; after that, nobody is added or dropped unseen.
      if (currentStep === 1 && !splitChosen.current) {
        splitChosen.current = true;
        form.setValue("splitWith", tripMembers);
      }
      setDirection(1);
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    }
  };

  const onSubmit = async (values: TExpenseSchema) => {
    if (currentStep !== LAST_STEP) {
      handleNext();
      return;
    }

    try {
      const expenseData = expensePayload(values);

      if (initialData) {
        await updateExpenseMutation.mutateAsync(expenseData);
      } else {
        await createExpenseMutation.mutateAsync(expenseData);
      }
      onSuccess();
    } catch (error) {
      logger.error("Failed to save expense", error);
      toast.error(apiErrorMessage(error, "Couldn't save that expense. Please try again."));
    }
  };

  const toggleMember = (member: string) => {
    const currentSplitWith = form.getValues("splitWith");
    const newSplitWith = currentSplitWith.includes(member)
      ? currentSplitWith.filter((m) => m !== member)
      : [...currentSplitWith, member];
    form.setValue("splitWith", newSplitWith, { shouldValidate: true });
  };

  const toggleSelectAll = () => {
    const currentSplitWith = form.getValues("splitWith");
    const allSelected = currentSplitWith.length === members.length;
    form.setValue("splitWith", allSelected ? [] : [...members], {
      shouldValidate: true,
    });
  };

  return {
    form,
    currentStep,
    direction,
    isSaving: createExpenseMutation.isPending || updateExpenseMutation.isPending,
    handleNext,
    handleBack,
    onSubmit,
    toggleMember,
    toggleSelectAll,
  };
}
