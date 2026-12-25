"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useUpdateTrip } from "@/src/hooks/useTrips";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Trip } from "@/src/shared/types";
import { Btn } from "../../shared/Kit/Button";
import { FieldError, FormDock } from "../../shared/Kit/Field";
import { hasDates } from "../../shared/tripDates";
import { TripFields } from "../../shared/TripForm/TripFields";
import { tripDetailsSchema, type TTripDetailsSchema } from "../CreateTrip/createTripZod";
import { activitiesOutside, dateInputValue } from "../Trip/tripView";
import { changedDates } from "./changedDates";

const LISTED = 3;

/** The trip's details, prefilled; warns (without blocking) when the new dates leave activities out. */
export function EditTripForm({ groupId, trip }: { groupId: string; trip: Trip }) {
  const router = useRouter();
  const updateTrip = useUpdateTrip(groupId, trip.id);
  const [error, setError] = useState<string | null>(null);
  const activities = trip.activities ?? [];
  const form = useForm<TTripDetailsSchema>({
    resolver: zodResolver(tripDetailsSchema),
    defaultValues: {
      tripName: trip.name,
      location: trip.location ?? "",
      undecided: !hasDates(trip),
      startDate: trip.startDate ? dateInputValue(trip.startDate) : "",
      endDate: trip.endDate ? dateInputValue(trip.endDate) : "",
    },
  });
  const { dirtyFields } = form.formState;
  const [startDate, endDate] = useWatch({ control: form.control, name: ["startDate", "endDate"] });
  const outside = activitiesOutside(activities, startDate, endDate);

  const onSubmit = async (values: TTripDetailsSchema) => {
    setError(null);
    try {
      await updateTrip.mutateAsync({
        name: values.tripName,
        location: values.location || null,
        ...changedDates(values, dirtyFields),
      });
      toast.success("Trip updated");
      router.push(`/group/${groupId}/trip/${trip.id}`, { transitionTypes: ["nav-back"] });
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to update trip. Please try again."));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {/* The server refuses to clear the dates of a trip that has plans or is locked in. */}
      <TripFields form={form} canBeUndecided={activities.length === 0 && trip.status !== "finalized"} />
      {outside.length > 0 ? (
        <p className='warn' role='status'>
          {outside.length} {outside.length === 1 ? "activity falls" : "activities fall"} outside these dates and
          won&apos;t show on the itinerary until you move {outside.length === 1 ? "it" : "them"}:{" "}
          {outside
            .slice(0, LISTED)
            .map((activity) => activity.title)
            .join(", ")}
          {outside.length > LISTED ? ` and ${outside.length - LISTED} more` : ""}.
        </p>
      ) : null}
      <FieldError message={error} />
      <FormDock>
        <Btn type='submit' disabled={updateTrip.isPending}>
          {updateTrip.isPending ? "Saving…" : "Save changes"}
        </Btn>
      </FormDock>
    </form>
  );
}
