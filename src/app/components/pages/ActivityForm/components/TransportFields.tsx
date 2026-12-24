import { Controller, type UseFormReturn } from "react-hook-form";
import { ChipField, type ChipOption } from "../../../shared/Kit/ChipField";
import { Field } from "../../../shared/Kit/Field";
import { TimeField } from "../../../shared/Kit/pickers/TimeField";
import { TRANSPORTATION_MODES, type TActivitySchema, type TTransportationMode } from "../activitySchema";

const MODE_LABEL: Record<TTransportationMode, string> = {
  commute: "Commute",
  car: "Car",
  plane: "Plane",
  bus: "Bus",
  train: "Train",
  taxi: "Taxi",
  walking: "Walking",
  other: "Other",
};

const ALL_MODES: ChipOption<TTransportationMode | "none">[] = [
  { value: "none", label: "No travel" },
  ...TRANSPORTATION_MODES.map((value) => ({ value, label: MODE_LABEL[value] })),
];
const RIDES = ALL_MODES.filter(({ value }) => value !== "none" && value !== "plane");

/** From and to: airports for a flight, pickup and dropoff for a ride. */
function RouteFields({ form, isFlight }: { form: UseFormReturn<TActivitySchema>; isFlight: boolean }) {
  return (
    <div className='pair'>
      <Field
        label={isFlight ? "From" : "Pickup"}
        index={1}
        placeholder={isFlight ? "MNL" : "Hostel"}
        {...form.register("pickupLocation")}
      />
      <Field
        label={isFlight ? "To" : "Dropoff"}
        index={1}
        placeholder={isFlight ? "IAO" : "Boat dock"}
        {...form.register("dropoffLocation")}
      />
    </div>
  );
}

/** While adding a flight or a ride: the route and, for a ride, what kind. */
export function AddTransportFields({ form, isFlight }: { form: UseFormReturn<TActivitySchema>; isFlight: boolean }) {
  return (
    <>
      <RouteFields form={form} isFlight={isFlight} />
      {isFlight ? null : (
        <ChipField
          label='How are you getting there?'
          index={2}
          options={RIDES}
          value={form.watch("transportationMode")}
          onChange={(mode) => form.setValue("transportationMode", mode === "none" ? undefined : mode)}
        />
      )}
    </>
  );
}

interface EditTransportFieldsProps {
  form: UseFormReturn<TActivitySchema>;
  /** "No travel" also empties the fields that go with it. */
  onClear: () => void;
}

/** While editing: any way of travelling or none, and the fields that one needs. */
export function EditTransportFields({ form, onClear }: EditTransportFieldsProps) {
  const mode = form.watch("transportationMode");
  const isFlight = mode === "plane";

  return (
    <>
      <ChipField
        label='How are you getting there?'
        index={3}
        options={ALL_MODES}
        value={mode ?? "none"}
        onChange={(chosen) => (chosen === "none" ? onClear() : form.setValue("transportationMode", chosen))}
      />
      {mode && mode !== "walking" ? (
        <>
          <RouteFields form={form} isFlight={isFlight} />
          <Controller
            control={form.control}
            name='pickupTime'
            render={({ field, fieldState }) => (
              <TimeField {...field} label={isFlight ? "Departure time" : "Pickup time"} index={2} error={fieldState.error?.message} />
            )}
          />
        </>
      ) : null}
    </>
  );
}
