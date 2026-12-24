"use client";

import type { Activity, Trip } from "@/src/shared/types";
import { AppShell } from "../../shared/AppShell/AppShell";
import { FormPage } from "../../shared/AppShell/FormPage";
import { Btn } from "../../shared/Kit/Button";
import { Field, FieldError, FormDock, SelectField, TextField } from "../../shared/Kit/Field";
import { Title } from "../../shared/Kit/Title";
import type { Back } from "../../shared/Kit/TopBar";
import { ACTIVITY_TYPES } from "./activityTypes";
import { AddTransportFields, EditTransportFields } from "./components/TransportFields";
import { TypePicker } from "./components/TypePicker";
import { useActivityForm } from "./useActivityForm";

interface ActivityFormProps {
  mode: "add" | "edit";
  tripId: string;
  groupId: string;
  trip: Trip;
  back: Back;
  /** Required in edit mode; ignored in add mode. */
  activity?: Activity;
  /** Add mode only: the day the user came from. */
  preSelectedDate?: Date | null;
  onSuccess: () => void;
}

/** The whole add or edit activity page. Adding starts by picking what it is; editing goes straight to the fields. */
const ActivityForm = ({ mode, tripId, groupId, trip, back, activity, preSelectedDate, onSuccess }: ActivityFormProps) => {
  const {
    form,
    error,
    selectedType,
    availableDates,
    isSaving,
    handleTypeSelect,
    handleBackToType,
    handleSkipTransportation,
    onSubmit,
  } = useActivityForm({ mode, tripId, groupId, trip, activity, preSelectedDate, onSuccess });

  if (mode === "add" && !selectedType) {
    return (
      <AppShell back={back} bodyClass='form'>
        <Title>What are you adding?</Title>
        <TypePicker onSelect={handleTypeSelect} />
      </AppShell>
    );
  }

  const isEditing = mode === "edit";
  const type = ACTIVITY_TYPES[selectedType ?? "general"];
  const isMove = selectedType === "flight" || selectedType === "transport";
  const { register } = form;
  const { errors } = form.formState;

  return (
    <FormPage back={back} title={isEditing ? "Edit activity" : type.label} lead='Only the first field is required.'>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Field
          label={type.titleLabel}
          placeholder={type.titlePlaceholder}
          error={errors.title?.message}
          {...register("title")}
        />
        {isMove ? (
          <AddTransportFields form={form} isFlight={selectedType === "flight"} />
        ) : (
          <Field
            label='Where?'
            index={1}
            placeholder='e.g. Cloud 9 boardwalk'
            maxLength={200}
            error={errors.location?.message}
            {...register("location")}
          />
        )}
        <SelectField label='Which day?' index={2} error={errors.date?.message} {...register("date")}>
          {availableDates.map((date) => (
            <option key={date.toISOString()} value={date.toISOString().split("T")[0]}>
              {date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </option>
          ))}
        </SelectField>
        <div className='pair'>
          <Field label='Starts' index={3} type='time' error={errors.startTime?.message} {...register("startTime")} />
          <Field label='Ends' index={3} type='time' error={errors.endTime?.message} {...register("endTime")} />
        </div>
        {isEditing ? <EditTransportFields form={form} onClear={handleSkipTransportation} /> : null}
        <TextField
          label='Notes'
          index={4}
          placeholder='Reservation numbers, gate info, what to pack'
          {...register("notes")}
        />
        <FieldError message={error} />
        <FormDock>
          {isEditing ? null : (
            <Btn tone='line' onClick={handleBackToType} disabled={isSaving}>
              Back
            </Btn>
          )}
          <Btn type='submit' disabled={isSaving}>
            {isSaving ? "Saving…" : isEditing ? "Save changes" : "Add activity"}
          </Btn>
        </FormDock>
      </form>
    </FormPage>
  );
};

export default ActivityForm;
