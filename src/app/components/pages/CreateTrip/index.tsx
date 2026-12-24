"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useGroup } from "@/src/hooks/useGroups";
import { useCreateTrip } from "@/src/hooks/useTrips";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { TripStatus } from "@/src/lib/utils/tripStatus";
import { FormPage } from "../../shared/AppShell/FormPage";
import { Btn } from "../../shared/Kit/Button";
import { FieldError, FormDock } from "../../shared/Kit/Field";
import { TripFields } from "../../shared/TripForm/TripFields";
import { tripDetailsSchema, type TTripDetailsSchema } from "./createTripZod";

export default function CreateTrip({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<TripStatus>("planning");
  const createTrip = useCreateTrip(groupId);
  const groupName = useGroup(groupId).data?.group?.name;
  const form = useForm<TTripDetailsSchema>({
    resolver: zodResolver(tripDetailsSchema),
    defaultValues: { tripName: "", location: "", startDate: "", endDate: "" },
  });

  const onSubmit = async (values: TTripDetailsSchema) => {
    setError(null);
    try {
      const { trip } = await createTrip.mutateAsync({ ...values, status });
      if (trip) router.push(`/group/${groupId}/trip/${trip.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to create trip"));
    }
  };

  // Stays disabled after saving, until the new trip opens.
  const isBusy = createTrip.isPending || createTrip.isSuccess;

  return (
    <FormPage
      back={{ href: `/group/${groupId}`, crumb: groupName ?? "Group" }}
      title='New trip'
      lead={`A trip for ${groupName ?? "your group"}. You can change all of this later.`}
    >
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <TripFields form={form} status={status} onStatusChange={setStatus} />
        <FieldError message={error} />
        <FormDock>
          <Btn type='submit' disabled={isBusy}>
            {isBusy ? "Creating…" : "Create trip"}
          </Btn>
        </FormDock>
      </form>
    </FormPage>
  );
}
