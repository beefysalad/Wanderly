import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/src/lib/axios";
import type { Group } from "@/src/shared/types";
import { isGuest } from "@/src/lib/guest-session";
import { forgetTrips } from "@/src/lib/realtime/refresh";
import { queryKeys } from "./queryKeys";

interface GroupsResponse {
  groups: Group[];
}

interface GroupResponse {
  group: Group;
}

interface CreateGroupRequest {
  name: string;
  colorScheme?: string;
  emoji?: string | null;
}

interface UpdateGroupRequest {
  groupId: string;
  name?: string;
  colorScheme?: string;
  emoji?: string | null;
}

export interface ValidatedGroup {
  groupId: string;
  groupName: string;
  /** Server-signed proof of guest access to this group. */
  guestToken: string;
}

interface JoinGroupRequest {
  groupCode: string;
}

/**
 * Query hook to fetch all groups the user is a member of
 */
export function useGroups(enabled: boolean = true) {
  return useQuery<GroupsResponse>({
    queryKey: queryKeys.groups.all,
    queryFn: async () => {
      const response = await api.get<GroupsResponse>("/groups");
      return response.data;
    },
    enabled,
  });
}

/**
 * Query hook to fetch a single group by ID
 */
export function useGroup(groupId: string | null) {
  return useQuery<GroupResponse>({
    queryKey: queryKeys.groups.detail(groupId),
    queryFn: async () => {
      if (!groupId) throw new Error("Group ID is required");
      const response = await api.get<GroupResponse>(`/groups/${groupId}`);
      return response.data;
    },
    enabled: !!groupId,
  });
}

/** The guest session doesn't change while a guest page is open. */
const subscribeToNothing = () => () => {};

/**
 * Query hook to fetch a group as a guest
 */
export function useGroupAsGuest(groupId: string | null) {
  // The server can't see the session, so the first render assumes there is one and shows "loading", not "not found".
  const hasSession = useSyncExternalStore(subscribeToNothing, isGuest, () => true);

  return useQuery<Group>({
    queryKey: queryKeys.groups.guest(groupId),
    queryFn: async () => {
      if (!groupId) throw new Error("Group ID is required");
      const response = await api.get<Group>(`/groups/${groupId}/guest`);
      return response.data;
    },
    enabled: !!groupId && hasSession,
  });
}

/**
 * Mutation hook to look up a group by code as a guest, without joining it
 */
export function useValidateGroupCode() {
  return useMutation<ValidatedGroup, Error, string>({
    mutationFn: async (code) => {
      const { data } = await api.post<Partial<ValidatedGroup>>("/groups/validate-code", { code });
      if (!data?.groupId || !data.guestToken) throw new Error("Invalid response from server");
      return { groupId: data.groupId, groupName: data.groupName ?? "this trip", guestToken: data.guestToken };
    },
  });
}

/**
 * Mutation hook to create a new group
 */
export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation<GroupResponse, Error, CreateGroupRequest>({
    mutationFn: async (data) => {
      const response = await api.post<GroupResponse>("/groups", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch groups list
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    },
  });
}

/**
 * Mutation hook to join a group by code
 */
export function useJoinGroup() {
  const queryClient = useQueryClient();

  return useMutation<GroupResponse, Error, JoinGroupRequest>({
    mutationFn: async (data) => {
      const response = await api.post<GroupResponse>("/groups/join", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch groups list
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    },
  });
}

/**
 * Mutation hook to leave a group
 */
export function useLeaveGroup() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (groupId) => {
      await api.post(`/groups/${groupId}/leave`);
    },
    onSuccess: (_, groupId) => {
      forgetTrips(queryClient, groupId);
      // Invalidate groups list and specific group
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
    },
  });
}

/**
 * Mutation hook to delete a group (creator only)
 */
export function useDeleteGroup() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (groupId) => {
      await api.delete(`/groups/${groupId}`);
    },
    onSuccess: (_, groupId) => {
      forgetTrips(queryClient, groupId);
      // Invalidate groups list and remove specific group from cache
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      queryClient.removeQueries({ queryKey: queryKeys.groups.detail(groupId) });
    },
  });
}

/**
 * Mutation hook to update a group (creator/admin only)
 */
export function useUpdateGroup() {
  const queryClient = useQueryClient();

  return useMutation<GroupResponse, Error, UpdateGroupRequest>({
    mutationFn: async (data) => {
      const { groupId, ...updates } = data;
      const response = await api.patch<GroupResponse>(`/groups/${groupId}`, updates);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate groups list and specific group
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(variables.groupId) });
    },
  });
}

/** Refreshes the lists and the group's own page after its cover changes. */
function useCoverChanged() {
  const queryClient = useQueryClient();
  return (groupId: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
  };
}

/**
 * Mutation hook to set a group's cover photo (any member)
 */
export function useSetGroupCover() {
  const coverChanged = useCoverChanged();

  return useMutation<GroupResponse, Error, { groupId: string; file: File }>({
    mutationFn: async ({ groupId, file }) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.put<GroupResponse>(`/groups/${groupId}/cover`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: (_, { groupId }) => coverChanged(groupId),
  });
}

/**
 * Mutation hook to remove a group's cover photo (any member)
 */
export function useRemoveGroupCover() {
  const coverChanged = useCoverChanged();

  return useMutation<GroupResponse, Error, string>({
    mutationFn: async (groupId) => {
      const response = await api.delete<GroupResponse>(`/groups/${groupId}/cover`);
      return response.data;
    },
    onSuccess: (_, groupId) => coverChanged(groupId),
  });
}
