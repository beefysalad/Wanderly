"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useDeleteActivity, useUpdateActivity } from "@/src/hooks/useActivities";
import { useCurrentUser } from "@/src/hooks/useCurrentUser";
import { useExpenses } from "@/src/hooks/useExpenses";
import { useGroup } from "@/src/hooks/useGroups";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { AppShell } from "../../shared/AppShell/AppShell";
import { StateCard } from "../../shared/AppShell/StateCard";
import { BottomSheet } from "../../shared/Kit/BottomSheet";
import { Btn, BtnLink } from "../../shared/Kit/Button";
import { ConfirmSheet } from "../../shared/Kit/ConfirmSheet";
import { SheetItem } from "../../shared/Kit/SheetItem";
import LoadingState from "../../shared/LoadingState";
import { blockingQuery } from "../../shared/StateMessage/loadError";
import { patchActivityInCache } from "../Trip/tripCache";
import { ActivityBody, ActivitySlab } from "./index";

interface ActivityDetailContainerProps {
  groupId: string;
  tripId: string;
  activityId: string;
}

const ActivityDetailContainer = ({ groupId, tripId, activityId }: ActivityDetailContainerProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();
  const groupQuery = useGroup(groupId);
  const { data: expensesData } = useExpenses(tripId);
  const deleteActivity = useDeleteActivity(tripId, groupId);
  const updateActivity = useUpdateActivity(tripId, groupId);
  const [sheet, setSheet] = useState<"menu" | "delete" | null>(null);
  const closeSheet = () => setSheet(null);

  const group = groupQuery.data?.group;
  const trip = group?.trips?.find((candidate) => candidate.id === tripId);
  const activity = trip?.activities?.find((candidate) => candidate.id === activityId);
  const tripHref = `/group/${groupId}/trip/${tripId}`;
  const editHref = `${tripHref}/activities/${activityId}/edit`;
  const back = { href: tripHref, crumb: activity?.title ?? "Activity" };

  if (groupQuery.isLoading) {
    return (
      <AppShell back={back}>
        <LoadingState />
      </AppShell>
    );
  }

  const failed = blockingQuery(groupQuery);
  if (failed) return <StateCard back={back} variant='error' query={failed} what='this activity' />;

  if (!activity || !group) {
    return (
      <StateCard
        back={back}
        title="We can't find this activity"
        body='It may have been deleted.'
        actionLabel='Go back'
        onAction={() => router.back()}
      />
    );
  }

  const remove = () =>
    deleteActivity.mutate(activityId, {
      onSuccess: () => router.push(`${tripHref}?tab=daily`, { transitionTypes: ["nav-back"] }),
      onError: (error) => {
        closeSheet();
        toast.error(apiErrorMessage(error, "Failed to delete activity. Please try again."));
      },
    });

  const toggleDone = async () => {
    const wasDone = activity.done;
    const setDone = (done: boolean) =>
      patchActivityInCache(queryClient, groupId, tripId, activityId, (current) => ({ ...current, done }));
    setDone(!wasDone);
    try {
      await updateActivity.mutateAsync({ activityId, updates: { done: !wasDone } });
    } catch (error) {
      setDone(wasDone);
      toast.error(apiErrorMessage(error, "Failed to update activity. Please try again."));
    }
  };

  return (
    <AppShell
      back={back}
      hero={<ActivitySlab activity={activity} />}
      right={
        <button id='activity-menu' type='button' className='rnd' aria-haspopup='dialog' aria-label='Activity actions' onClick={() => setSheet("menu")}>
          <EllipsisVertical className='ic' />
        </button>
      }
      dock={
        <>
          <Btn icon={Check} tone={activity.done ? "green" : "sun"} aria-pressed={!!activity.done} onClick={toggleDone}>
            {activity.done ? "Done" : "Mark as done"}
          </Btn>
          <BtnLink tone='line' href={editHref}>
            Edit
          </BtnLink>
        </>
      }
    >
      <ActivityBody
        activity={activity}
        group={group}
        expenses={expensesData?.expenses || []}
        userEmail={user?.email || ""}
        expenseHref={(expense) => `/group/${groupId}/expenses/${expense.id}?tripId=${tripId}`}
      />
      <BottomSheet open={sheet === "menu"} onClose={closeSheet} label='Activity actions' anchor='activity-menu'>
        <h2>{activity.title}</h2>
        <SheetItem icon={Pencil} href={editHref} onClick={closeSheet}>
          Edit activity
        </SheetItem>
        <SheetItem icon={Trash2} bad onClick={() => setSheet("delete")}>
          Delete activity
        </SheetItem>
      </BottomSheet>
      <ConfirmSheet
        open={sheet === "delete"}
        title='Delete this activity?'
        body={`${activity.title} comes off the plan for everyone in the group. This can't be undone.`}
        confirmLabel='Delete activity'
        busy={deleteActivity.isPending}
        onConfirm={remove}
        onClose={closeSheet}
      />
    </AppShell>
  );
};

export default ActivityDetailContainer;
