"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useUpdateBudget } from "@/src/hooks/useBudgets";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { formatPesoTidy } from "@/src/lib/utils/money";
import type { Budget } from "@/src/shared/types";
import { cssVars } from "../../../shared/Kit/cssVars";
import { CATEGORY_STYLE, categoryKey } from "../../Expenses/expenseView";

interface BudgetRowProps {
  budget: Budget;
  groupId: string;
  tripId: string;
  index: number;
}

/** A planned item, which opens its form, with a switch for booked. */
export function BudgetRow({ budget, groupId, tripId, index }: BudgetRowProps) {
  const update = useUpdateBudget(tripId, budget.id, groupId);
  const { icon: Icon, color } = CATEGORY_STYLE[categoryKey(budget.category)];
  const name = budget.description || "Untitled item";
  const details = [formatPesoTidy(Number(budget.amount)), budget.isBooked ? "booked" : "estimate", budget.activity?.title];

  const toggleBooked = () =>
    update.mutate(
      { isBooked: !budget.isBooked },
      { onError: (error) => toast.error(apiErrorMessage(error, "Couldn't update that item")) },
    );

  return (
    <div className='erow' style={cssVars({ i: index, c: color })}>
      <span className='ci'>
        <Icon className='ic' />
      </span>
      <Link className='et' href={`/group/${groupId}/trip/${tripId}/budget/${budget.id}/edit`}>
        <strong>{name}</strong>
        <small>{details.filter(Boolean).join(", ")}</small>
      </Link>
      <button
        type='button'
        className='sw'
        role='switch'
        aria-checked={budget.isBooked}
        aria-label={`${name} booked`}
        disabled={update.isPending}
        onClick={toggleBooked}
      >
        <i />
      </button>
    </div>
  );
}
