import type { UseFormRegister } from "react-hook-form";
import type { TBudgetSchema } from "../budgetSchema";
import { BUDGET_LABEL } from "./budgetFieldStyles";

interface AmountFieldProps {
  register: UseFormRegister<TBudgetSchema>;
  error?: string;
}

export function AmountField({ register, error }: AmountFieldProps) {
  return (
    <div>
      <label className={BUDGET_LABEL}>
        Planned Amount
      </label>
      <div className='relative group'>
        <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
          <span className='text-slate-400 font-semibold text-lg'>₱</span>
        </div>
        <input
          type='number'
          step='0.01'
          {...register("amount")}
          placeholder='0.00'
          className='w-full pl-10 pr-4 py-4 bg-slate-800/50 border border-white/10 rounded-2xl text-3xl font-bold text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all'
          autoFocus
        />
      </div>
      {error && (
        <p className='mt-2 text-sm text-red-400'>{error}</p>
      )}
    </div>
  );
}
