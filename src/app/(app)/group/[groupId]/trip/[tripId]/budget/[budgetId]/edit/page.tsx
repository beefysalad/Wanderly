"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { toast } from "sonner";
import { BudgetFormPage } from "@/src/app/components/pages/Budget/BudgetFormPage";

export default function EditBudgetPage({
  params,
}: {
  params: Promise<{ groupId: string; tripId: string; budgetId: string }>;
}) {
  const router = useRouter();
  const ids = use(params);

  const finish = (message: string) => {
    toast.success(message);
    router.push(`/group/${ids.groupId}/trip/${ids.tripId}?tab=budget`);
  };

  return (
    <BudgetFormPage
      {...ids}
      onSaved={() => finish("Budget updated successfully")}
      onDeleted={() => finish("Budget item deleted")}
    />
  );
}
