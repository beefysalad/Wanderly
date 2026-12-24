import { Controller, type UseFormReturn } from "react-hook-form";
import { TRIP_STATUSES, getTripStatus, type TripStatus } from "@/src/lib/utils/tripStatus";
import type { TTripDetailsSchema } from "../../pages/CreateTrip/createTripZod";
import { ChipField } from "../Kit/ChipField";
import { Field } from "../Kit/Field";
import { DateField } from "../Kit/pickers/DateField";
import { daysBetween } from "../tripDates";

const STATUS_OPTIONS = TRIP_STATUSES.map((value) => ({ value, label: getTripStatus(value).label }));

interface TripFieldsProps {
  form: UseFormReturn<TTripDetailsSchema>;
  status: TripStatus;
  onStatusChange: (status: TripStatus) => void;
}

/** Name, place, dates and status, shared by the create and edit trip forms. */
export function TripFields({ form, status, onStatusChange }: TripFieldsProps) {
  const { control, register, watch } = form;
  const { errors } = form.formState;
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
      {days ? <p className='note'>{days === 1 ? "A day trip" : `${days} days`}</p> : null}
      <ChipField label='Status' index={3} options={STATUS_OPTIONS} value={status} onChange={onStatusChange} />
    </>
  );
}
