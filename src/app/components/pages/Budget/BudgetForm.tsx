"use client";
import { AlignLeft } from "lucide-react";
import type { Activity, Budget } from "@/src/shared/types";
import { ActivityLink } from "./components/ActivityLink";
import { AmountField } from "./components/AmountField";
import { BUDGET_LABEL } from "./components/budgetFieldStyles";
import { CategoryAndStatus } from "./components/CategoryAndStatus";
import { useBudgetForm } from "./useBudgetForm";

interface BudgetFormProps {
  tripId: string;
  groupId: string;
  activities: Activity[];
  onSuccess: () => void;
  initialData?: Budget;
}

const BudgetForm = ({ tripId, groupId, activities, onSuccess, initialData }: BudgetFormProps) => {
  const { form, onSubmit } = useBudgetForm({ tripId, groupId, budget: initialData, onSaved: onSuccess });
  const { register, setValue, watch } = form;
  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={onSubmit} className='space-y-6'>
      <AmountField register={register} error={errors.amount?.message} />

      <div>
        <label className={BUDGET_LABEL}>
          Description
        </label>
        <div className='relative'>
          <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
            <AlignLeft className='w-5 h-5 text-slate-500' />
          </div>
          <input
            type='text'
            {...register("description")}
            placeholder='Ex: Food for Day 1, Flight tickets...'
            className='w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all font-medium'
          />
        </div>
        {errors.description && (
          <p className='mt-2 text-sm text-red-400'>
            {errors.description.message}
          </p>
        )}
      </div>

      <CategoryAndStatus
        register={register}
        isBooked={watch("isBooked")}
        onBookedChange={(isBooked) => setValue("isBooked", isBooked)}
      />

      {activities.length > 0 && <ActivityLink register={register} activities={activities} />}

      <div className='pt-4 pb-2'>
        <button
          type='submit'
          disabled={isSubmitting}
          className='w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-2xl font-bold shadow-lg shadow-orange-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50'
        >
          {isSubmitting ? (
            <span className='w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin' />
          ) : initialData ? (
            "Update Budget"
          ) : (
            "Save Budget Estimate"
          )}
        </button>
      </div>
    </form>
  );
};

export default BudgetForm;
