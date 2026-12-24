import { Target } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";
import type { Activity } from "@/src/shared/types";
import type { TBudgetSchema } from "../budgetSchema";
import { BUDGET_LABEL } from "./budgetFieldStyles";

interface ActivityLinkProps {
  register: UseFormRegister<TBudgetSchema>;
  activities: Activity[];
}

/** Optionally ties the budget to one of the trip's activities. */
export function ActivityLink({ register, activities }: ActivityLinkProps) {
  return (
    <div>
      <label className={BUDGET_LABEL}>
        Link to Activity (Optional)
      </label>
      <div className='relative'>
        <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
          <Target className='w-4 h-4 text-slate-500' />
        </div>
        <select
          {...register("activityId")}
          className='w-full pl-10 pr-3 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all appearance-none'
        >
          <option value=''>No activity linked</option>
          {activities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {activity.title} (
              {new Date(activity.date).toLocaleDateString()})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
