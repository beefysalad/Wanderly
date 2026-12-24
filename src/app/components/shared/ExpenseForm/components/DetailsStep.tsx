import type { UseFormReturn } from "react-hook-form";
import type { Activity } from "@/src/shared/types";
import { CATEGORY_OPTIONS, categoryKey } from "../../../pages/Expenses/expenseView";
import { ChipField } from "../../Kit/ChipField";
import { AmountField, Field, SelectField } from "../../Kit/Field";
import { formatActivityDisplay } from "../activityOptions";
import type { TExpenseSchema } from "../expenseSchema";

interface DetailsStepProps {
  form: UseFormReturn<TExpenseSchema>;
  members: string[];
  getDisplayName: (email: string) => string;
  activities: Activity[];
  /** The payer isn't a member, so their name is typed in. */
  paidByGuest: boolean;
  onPaidByGuestChange: (paidByGuest: boolean) => void;
}

/** Step 1: the amount, what it was for, its category, who paid, when, and an optional linked activity. */
export function DetailsStep({
  form,
  members,
  getDisplayName,
  activities,
  paidByGuest,
  onPaidByGuestChange,
}: DetailsStepProps) {
  const { errors } = form.formState;

  return (
    <>
      <AmountField label='How much?' error={errors.amount?.message} {...form.register("amount")} />
      <Field
        label='What was it for?'
        index={1}
        placeholder='e.g. Tricycle to Cloud 9'
        error={errors.description?.message}
        {...form.register("description")}
      />
      <ChipField
        label='Category'
        index={2}
        options={CATEGORY_OPTIONS}
        value={categoryKey(form.watch("category"))}
        onChange={(category) => form.setValue("category", category, { shouldValidate: true })}
      />
      <div>
        <div className='pair'>
          {paidByGuest ? (
            <Field
              label='Paid by'
              index={3}
              placeholder='Their name'
              error={errors.paidBy?.message}
              {...form.register("paidBy")}
            />
          ) : (
            <SelectField label='Paid by' index={3} error={errors.paidBy?.message} {...form.register("paidBy")}>
              {members.map((member) => (
                <option key={member} value={member}>
                  {getDisplayName(member)}
                </option>
              ))}
            </SelectField>
          )}
          <Field label='When' index={3} type='date' error={errors.date?.message} {...form.register("date")} />
        </div>
        <button type='button' className='lnk' onClick={() => onPaidByGuestChange(!paidByGuest)}>
          {paidByGuest ? "Pick a member instead" : "Someone without an account paid"}
        </button>
      </div>
      {activities.length > 0 ? (
        <SelectField label='Link to activity' index={4} {...form.register("activityId")}>
          <option value=''>No activity linked</option>
          {activities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {formatActivityDisplay(activity)}
            </option>
          ))}
        </SelectField>
      ) : null}
    </>
  );
}
