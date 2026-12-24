import type { UpdateProfileBody } from "@/src/app/api/profile/schemas";
import type { TEditProfileSchema } from "./editProfileZod";

interface SavedProfile {
  name?: string | null;
  bio?: string | null;
  travelStyle?: string | null;
}

/** The profile fields to PATCH: only what differs from what is already saved. */
export function profileChanges(
  values: Pick<TEditProfileSchema, "name" | "bio" | "travelStyle">,
  saved: SavedProfile,
  uploadedPhotoURL: string | null,
): UpdateProfileBody {
  const changes: UpdateProfileBody = {};

  if (values.name && values.name !== saved.name) changes.name = values.name;
  if (uploadedPhotoURL) changes.photoURL = uploadedPhotoURL;
  if ((values.bio ?? "") !== (saved.bio ?? "")) changes.bio = values.bio;
  if ((values.travelStyle ?? "") !== (saved.travelStyle ?? "")) changes.travelStyle = values.travelStyle;

  return changes;
}
