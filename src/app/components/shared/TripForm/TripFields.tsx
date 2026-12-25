import { Controller, type UseFormReturn } from "react-hook-form";
import type { TTripDetailsSchema } from "../../pages/CreateTrip/createTripZod";
import { ChipField } from "../Kit/ChipField";
import { Field } from "../Kit/Field";
import { DateField } from "../Kit/pickers/DateField";
import { daysBetween } from "../tripDates";

const DATE_OPTIONS = [
  { value: "dates" as const, label: "Pick dates" },
  { value: "undecided" as const, label: "Not sure yet" },
];

interface TripFieldsProps {
  form: UseFormReturn<TTripDetailsSchema>;
  /** Offers to leave the dates open; not for a trip that already depends on them. */
  canBeUndecided: boolean;
}

/** Name, place and dates, shared by the create and edit trip forms. */
export function TripFields({ form, canBeUndecided }: TripFieldsProps) {
  const { control, register, watch } = form;
  const { errors } = form.formState;
  const undecided = watch("undecided");
  const days = daysBetween(watch("startDate"), watch("endDate"));

  return (
    <>
      <Field
        label='Trip name'
        placeholder='e.g. Siargao'
        maxLength={60}
        error={errors.tripName?.message}
        {...register("tripName")}
      />
      <Field label='Where to?' index={1} placeholder='e.g. General Luna, Siargao' {...register("location")} />
      {canBeUndecided ? (
        <ChipField
          label='When?'
          index={2}
          options={DATE_OPTIONS}
          value={undecided ? "undecided" : "dates"}
          onChange={(choice) => form.setValue("undecided", choice === "undecided", { shouldDirty: true })}
        />
      ) : null}
      {undecided ? (
        <p className='note'>Plans need days, so you can add those once the dates are set.</p>
      ) : (
        <div className='pair'>
          <Controller
            control={control}
            name='startDate'
            render={({ field, fieldState }) => (
              <DateField {...field} label='First day' index={2} error={fieldState.error?.message} />
            )}
          />
          <Controller
            control={control}
            name='endDate'
            render={({ field, fieldState }) => (
              <DateField {...field} label='Last day' index={2} min={watch("startDate")} error={fieldState.error?.message} />
            )}
          />
        </div>
      )}
      {days && !undecided ? <p className='note'>{days === 1 ? "A day trip" : `${days} days`}</p> : null}
    </>
  );
}
