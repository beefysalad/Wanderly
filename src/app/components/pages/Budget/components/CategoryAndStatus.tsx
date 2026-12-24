import { CheckCircle2, Circle } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";
import type { TBudgetSchema } from "../budgetSchema";
import { BUDGET_LABEL } from "./budgetFieldStyles";

interface CategoryAndStatusProps {
  register: UseFormRegister<TBudgetSchema>;
  isBooked: boolean;
  onBookedChange: (isBooked: boolean) => void;
}

/** What the money is for, and whether it is an estimate or already booked. */
export function CategoryAndStatus({ register, isBooked, onBookedChange }: CategoryAndStatusProps) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
      <div>
        <label className={BUDGET_LABEL}>
          Category
        </label>
        <div className='relative'>
          <select
            {...register("category")}
            className='w-full px-3 py-2.5 bg-slate-800/50 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all appearance-none'
          >
            <option value='accommodation'>🏨 Accommodation</option>
            <option value='food'>🍽️ Food & Dining</option>
            <option value='transport'>🚗 Transport</option>
            <option value='activities'>🎯 Activities</option>
            <option value='other'>📌 Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className={BUDGET_LABEL}>
          Status
        </label>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => onBookedChange(false)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-2 ${
              !isBooked
                ? "bg-orange-500/20 border-orange-500 text-orange-400"
                : "bg-slate-800 border-white/5 text-slate-500 hover:text-slate-300"
            }`}
          >
            <Circle className='w-3 h-3' />
            Estimate
          </button>
          <button
            type='button'
            onClick={() => onBookedChange(true)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-2 ${
              isBooked
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                : "bg-slate-800 border-white/5 text-slate-500 hover:text-slate-300"
            }`}
          >
            <CheckCircle2 className='w-3 h-3' />
            Booked
          </button>
        </div>
      </div>
    </div>
  );
}
