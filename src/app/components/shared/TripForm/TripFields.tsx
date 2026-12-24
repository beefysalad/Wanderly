import type { UseFormReturn } from "react-hook-form";
import { TRIP_STATUSES, getTripStatus, type TripStatus } from "@/src/lib/utils/tripStatus";
import type { TTripDetailsSchema } from "../../pages/CreateTrip/createTripZod";
import { ChipField } from "../Kit/ChipField";
import { Field } from "../Kit/Field";
import { daysBetween } from "../tripDates";

const STATUS_OPTIONS = TRIP_STATUSES.map((value) => ({ value, label: getTripStatus(value).label }));

interface TripFieldsProps {
  form: UseFormReturn<TTripDetailsSchema>;
  status: TripStatus;
  onStatusChange: (status: TripStatus) => void;
}

/** Name, place, dates and status, shared by the create and edit trip forms. */
export function TripFields({ form, status, onStatusChange }: TripFieldsProps) {
  const { register, watch } = form;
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
        <Field label='First day' index={2} type='date' error={errors.startDate?.message} {...register("startDate")} />
        <Field label='Last day' index={2} type='date' error={errors.endDate?.message} {...register("endDate")} />
      </div>
      {days ? <p className='note'>{days === 1 ? "A day trip" : `${days} days`}</p> : null}
      <ChipField label='Status' index={3} options={STATUS_OPTIONS} value={status} onChange={onStatusChange} />
    </>
  );
}
