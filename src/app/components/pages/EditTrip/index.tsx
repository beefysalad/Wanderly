"use client";

import { useRouter } from "next/navigation";
import { useGroup } from "@/src/hooks/useGroups";
import { AppShell } from "../../shared/AppShell/AppShell";
import { FormPage } from "../../shared/AppShell/FormPage";
import { StateCard } from "../../shared/AppShell/StateCard";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { EditTripForm } from "./EditTripForm";

interface EditTripProps {
  groupId: string;
  tripId: string;
}

/** Edit a trip's name, place, dates and status. Any member of the group can. */
export default function EditTrip({ groupId, tripId }: EditTripProps) {
  const router = useRouter();
  const groupQuery = useGroup(groupId);
  const trip = groupQuery.data?.group?.trips?.find((candidate) => candidate.id === tripId);
  const back = { href: `/group/${groupId}/trip/${tripId}`, crumb: trip?.name ?? "Trip" };

  if (groupQuery.isLoading) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = blockingQuery(groupQuery);
  if (failed) return <StateCard back={back} variant='error' query={failed} what='this trip' />;

  if (!trip) {
    return (
      <StateCard
        back={back}
        title="We can't find this trip"
        body='It may have been deleted.'
        actionLabel='Go to the group'
        onAction={() => router.push(`/group/${groupId}`)}
      />
    );
  }

  return (
    <FormPage back={back} title='Edit trip' lead='Everyone in the group sees the change.'>
      <EditTripForm groupId={groupId} trip={trip} />
    </FormPage>
  );
}
