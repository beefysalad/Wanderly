"use client";

import { useRouter } from "next/navigation";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroupAsGuest } from "@/src/hooks/useGroups";
import { GuestShell } from "../../shared/AppShell/GuestShell";
import LoadingState from "../../shared/LoadingState";
import { StateMessage } from "../../shared/StateMessage";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { ActivityBody, ActivitySlab } from "../ActivityDetail";

interface GuestActivityDetailContainerProps {
  groupId: string;
  tripId: string;
  activityId: string;
}

const GuestActivityDetailContainer = ({ groupId, tripId, activityId }: GuestActivityDetailContainerProps) => {
  const router = useRouter();
  const groupQuery = useGroupAsGuest(groupId);
  const { data: expensesData } = useExpenses(tripId);

  const group = groupQuery.data;
  const trip = group?.trips?.find((candidate) => candidate.id === tripId);
  const activity = trip?.activities?.find((candidate) => candidate.id === activityId);
  const back = { href: `/guest/group/${groupId}/trip/${tripId}`, crumb: activity?.title ?? "Activity" };
  const failed = blockingQuery(groupQuery);

  if (groupQuery.isLoading || failed || !activity || !group) {
    return (
      <GuestShell group={group} back={back}>
        {groupQuery.isLoading ? (
          <LoadingState />
        ) : failed ? (
          <StateMessage variant='error' query={failed} what='this activity' signInHref='/guest/join' />
        ) : (
          <StateMessage
            title="We can't find this activity"
            body='It may have been deleted.'
            actionLabel='Go back'
            onAction={() => router.back()}
          />
        )}
      </GuestShell>
    );
  }

  return (
    <GuestShell group={group} back={back} hero={<ActivitySlab activity={activity} />}>
      <ActivityBody
        activity={activity}
        group={group}
        expenses={expensesData?.expenses || []}
        userEmail=''
        expenseHref={(expense) => `/guest/group/${groupId}/expenses/${expense.id}?tripId=${tripId}`}
      />
    </GuestShell>
  );
};

export default GuestActivityDetailContainer;
