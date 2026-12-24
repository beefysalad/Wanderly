"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { toast } from "sonner";
import { BudgetFormPage } from "@/src/app/components/pages/Budget/BudgetFormPage";

export default function AddBudgetPage({ params }: { params: Promise<{ groupId: string; tripId: string }> }) {
  const router = useRouter();
  const ids = use(params);

  return (
    <BudgetFormPage
      {...ids}
      onSaved={() => {
        toast.success("Budget added successfully");
        router.push(`/group/${ids.groupId}/trip/${ids.tripId}?tab=budget`);
      }}
    />
  );
}
