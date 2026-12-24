import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/hooks/queryKeys";
import { useDeleteActivity, useUpdateActivity } from "@/src/hooks/useActivities";
import { useNavigationLoading } from "@/src/hooks/useNavigationLoading";
import { useDeleteTrip, useUpdateTrip } from "@/src/hooks/useTrips";
import { logger } from "@/src/lib/logger";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import type { Activity, Trip } from "@/src/shared/types";
import { patchActivityInCache, patchTripInCache } from "./tripCache";

type TripStatus = "planning" | "finalized" | "ongoing" | "cancelled";

/** All of the trip page's mutations (activities, status, export, delete) and their UI flags. */
export function useTripActions(groupId: string, tripId: string, trip: Trip | null) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const deleteTrip = useDeleteTrip(groupId, tripId);
  const updateTrip = useUpdateTrip(groupId, tripId);
  const updateActivity = useUpdateActivity(tripId, groupId);
  const deleteActivity = useDeleteActivity(tripId, groupId);
  const { isNavigating, withNavigation } = useNavigationLoading();

  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [showDeleteActivityModal, setShowDeleteActivityModal] = useState<boolean>(false);
  const [activityToDelete, setActivityToDelete] = useState<string | null>(null);
  const [isEditingStatus, setIsEditingStatus] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);

  const handleDeleteTrip = async () => {
    try {
      await withNavigation(async () => {
        await deleteTrip.mutateAsync();
        router.push(`/group/${groupId}`);
      });
    } catch (err) {
      setShowDeleteModal(false);
      alert(apiErrorMessage(err, "Failed to delete trip. Please try again."));
    }
  };

  const handleExportSchedule = async (format: "png" | "ics") => {
    if (!trip) return;

    setIsExporting(true);
    setShowExportMenu(false);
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
      alert(apiErrorMessage(error, "Failed to export schedule. Please try again."));
    } finally {
      setIsExporting(false);
    }
  };

  const handleUpdateActivity = async (id: string, updates: Partial<Activity>) => {
    patchActivityInCache(queryClient, groupId, tripId, id, (a) => ({ ...a, ...updates }));

    try {
      await updateActivity.mutateAsync({ activityId: id, updates });
    } catch (err) {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
      alert(apiErrorMessage(err, "Failed to update activity. Please try again."));
    }
  };

  const handleDeleteActivity = async () => {
    if (!activityToDelete) return;

    try {
      await deleteActivity.mutateAsync(activityToDelete);
      setShowDeleteActivityModal(false);
      setActivityToDelete(null);
    } catch (err) {
      alert(apiErrorMessage(err, "Failed to delete activity. Please try again."));
    }
  };

  const openDeleteActivityModal = (id: string) => {
    setActivityToDelete(id);
    setShowDeleteActivityModal(true);
  };

  const closeDeleteActivityModal = () => {
    setShowDeleteActivityModal(false);
    setActivityToDelete(null);
  };

  const handleToggleDone = async (id: string) => {
    if (!trip) return;
    const activity = trip.activities?.find((a) => a.id === id);
    if (!activity) return;

    const newDoneState = !activity.done;
    const previousState = activity.done;

    patchActivityInCache(queryClient, groupId, tripId, id, (a) => ({ ...a, done: newDoneState }));

    try {
      await updateActivity.mutateAsync({ activityId: id, updates: { done: newDoneState } });
    } catch (err) {
      patchActivityInCache(queryClient, groupId, tripId, id, (a) => ({ ...a, done: previousState }));
      alert(apiErrorMessage(err, "Failed to update activity. Please try again."));
    }
  };

  const handleStatusChange = async (newStatus: TripStatus) => {
    if (!trip) return;

    const previousStatus = trip.status || "planning";

    // Optimistically update the cache
    patchTripInCache(queryClient, groupId, tripId, (t) => ({ ...t, status: newStatus }));

    setIsEditingStatus(false);

    try {
      await updateTrip.mutateAsync({ status: newStatus });
    } catch (err) {
      // Revert optimistic update on error
      patchTripInCache(queryClient, groupId, tripId, (t) => ({ ...t, status: previousStatus }));
      setIsEditingStatus(true); // Keep editing mode open on error
      alert(apiErrorMessage(err, "Failed to update trip status. Please try again."));
    }
  };

  return {
    isNavigating,
    deleteTripPending: deleteTrip.isPending,
    showDeleteModal,
    setShowDeleteModal,
    showDeleteActivityModal,
    isDeletingActivity: deleteActivity.isPending,
    isEditingStatus,
    setIsEditingStatus,
    isExporting,
    showExportMenu,
    setShowExportMenu,
    handleDeleteTrip,
    handleExportSchedule,
    handleUpdateActivity,
    handleDeleteActivity,
    openDeleteActivityModal,
    closeDeleteActivityModal,
    handleToggleDone,
    handleStatusChange,
  };
}
