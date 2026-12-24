import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";

/** Whether joining failed only because this person is already in the group. */
export const isAlreadyMember = (error: unknown) => apiErrorMessage(error, "").includes("already a member");

export function inviteErrorMessage(error: unknown): string {
  const message = apiErrorMessage(error, "Failed to join group");
  return message.includes("not found")
    ? "Invalid invite link. This group may have been deleted or the link is incorrect."
    : message;
}
