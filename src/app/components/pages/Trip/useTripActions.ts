import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { queryKeys } from "@/src/hooks/queryKeys";
import { useUpdateActivity } from "@/src/hooks/useActivities";
import { useDeleteTrip, useUpdateTrip } from "@/src/hooks/useTrips";
import { logger } from "@/src/lib/logger";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { TripStatus } from "@/src/lib/utils/tripStatus";
import type { Activity, Trip } from "@/src/shared/types";
import { patchActivityInCache, patchTripInCache } from "./tripCache";

type TripSheet = "menu" | "status" | "delete";

/** All of the trip page's mutations (activities, status, export, delete), and which sheet is open. */
export function useTripActions(groupId: string, tripId: string, trip: Trip | null) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const removeTrip = useDeleteTrip(groupId, tripId);
  const updateTrip = useUpdateTrip(groupId, tripId);
  const updateActivity = useUpdateActivity(tripId, groupId);
  const [sheet, setSheet] = useState<TripSheet | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const deleteTrip = async () => {
    try {
      await removeTrip.mutateAsync();
      setSheet(null);
      router.push(`/group/${groupId}`, { transitionTypes: ["nav-back"] });
    } catch (error) {
      setSheet(null);
      toast.error(apiErrorMessage(error, "Failed to delete trip. Please try again."));
    }
  };

  const exportSchedule = async (format: "png" | "ics") => {
    if (!trip) return;
    setIsExporting(true);
    setSheet(null);
    try {
      // Dynamic imports keep the exporters, only needed on click, out of the Trip bundle.
      if (format === "png") {
        const { exportScheduleToPNG } = await import("@/src/lib/export/exportSchedulePng");
        await exportScheduleToPNG({ trip, activities: trip.activities || [] });
      } else {
        const { exportScheduleToICS } = await import("@/src/lib/export/exportScheduleIcs");
        await exportScheduleToICS({ trip, activities: trip.activities || [] });
      }
    } catch (error) {
      logger.error("Failed to export schedule", error);
      toast.error(apiErrorMessage(error, "Failed to export schedule. Please try again."));
    } finally {
      setIsExporting(false);
    }
  };

  /** Shows an activity's change straight away; a failed save fetches the real state again. */
  const changeActivity = async (id: string, updates: Partial<Activity>) => {
    patchActivityInCache(queryClient, groupId, tripId, id, (activity) => ({ ...activity, ...updates }));
    try {
      await updateActivity.mutateAsync({ activityId: id, updates });
    } catch (error) {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      toast.error(apiErrorMessage(error, "Failed to update activity. Please try again."));
    }
  };

  const toggleDone = async (id: string) => {
    const activity = trip?.activities?.find((candidate) => candidate.id === id);
    if (activity) await changeActivity(id, { done: !activity.done });
  };

  const changeStatus = async (status: TripStatus) => {
    if (!trip) return;
    setSheet(null);
    const previous = trip.status || "planning";
    if (status === previous) return;
    patchTripInCache(queryClient, groupId, tripId, (current) => ({ ...current, status }));
    try {
      await updateTrip.mutateAsync({ status });
    } catch (error) {
      patchTripInCache(queryClient, groupId, tripId, (current) => ({ ...current, status: previous }));
      toast.error(apiErrorMessage(error, "Failed to update trip status. Please try again."));
    }
  };

  return {
    sheet,
    openSheet: setSheet,
    closeSheet: () => setSheet(null),
    isDeleting: removeTrip.isPending,
    isExporting,
    deleteTrip,
    exportSchedule,
    changeActivity,
    toggleDone,
    changeStatus,
  };
}

export type TripActions = ReturnType<typeof useTripActions>;
