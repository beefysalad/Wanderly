"use client";

import { useState } from "react";
import { Controller } from "react-hook-form";
import type { Activity, Budget } from "@/src/shared/types";
import { Btn } from "../../shared/Kit/Button";
import { ChipField } from "../../shared/Kit/ChipField";
import { ConfirmSheet } from "../../shared/Kit/ConfirmSheet";
import { AmountField, Field, FormDock } from "../../shared/Kit/Field";
import { OptionField } from "../../shared/Kit/pickers/OptionField";
import { CATEGORY_OPTIONS, categoryKey } from "../Expenses/expenseView";
import { useBudgetForm } from "./useBudgetForm";

interface BudgetFormProps {
  tripId: string;
  groupId: string;
  activities: Activity[];
  onSaved: () => void;
  /** The item being edited; leave out to add one. */
  budget?: Budget;
  onDeleted?: () => void;
}

const PRICE_OPTIONS = [
  { value: "estimate" as const, label: "Estimate" },
  { value: "booked" as const, label: "Booked" },
];

/** One planned item: how much, what for, and whether the price is fixed. */
const BudgetForm = ({ tripId, groupId, activities, onSaved, budget, onDeleted }: BudgetFormProps) => {
  const { form, onSubmit, remove, isDeleting } = useBudgetForm({ tripId, groupId, budget, onSaved, onDeleted });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { control, register, setValue, watch } = form;
  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={onSubmit} noValidate>
      <AmountField label='Amount' error={errors.amount?.message} {...register("amount")} />
      <Field
        label='What is it?'
        index={1}
        placeholder='e.g. Food for day one'
        error={errors.description?.message}
        {...register("description")}
      />
      <ChipField
        label='Category'
        index={2}
        options={CATEGORY_OPTIONS}
        value={categoryKey(watch("category"))}
        onChange={(category) => setValue("category", category, { shouldDirty: true })}
      />
      <ChipField
        label='Is the price fixed?'
        index={3}
        options={PRICE_OPTIONS}
        value={watch("isBooked") ? "booked" : "estimate"}
        onChange={(price) => setValue("isBooked", price === "booked", { shouldDirty: true })}
      />
      {activities.length > 0 ? (
        <Controller
          control={control}
          name='activityId'
          render={({ field }) => (
            <OptionField
              {...field}
              label='Link to activity'
              index={4}
              options={[
                { value: "", label: "No activity linked" },
                ...activities.map(({ id, title, date }) => ({
                  value: id,
                  label: `${title} (${new Date(date).toLocaleDateString()})`,
                })),
              ]}
            />
          )}
        />
      ) : null}
      <FormDock>
        {budget ? (
          <Btn tone='line' onClick={() => setConfirmingDelete(true)}>
            Delete
          </Btn>
        ) : null}
        <Btn type='submit' disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : budget ? "Save changes" : "Add item"}
        </Btn>
      </FormDock>
      {budget ? (
        <ConfirmSheet
          open={confirmingDelete}
          title='Delete this item?'
          body={`${budget.description || "This item"} comes off the budget for everyone in the group.`}
          confirmLabel='Delete item'
          busy={isDeleting}
          onConfirm={remove}
          onClose={() => setConfirmingDelete(false)}
        />
      ) : null}
    </form>
  );
};

export default BudgetForm;
