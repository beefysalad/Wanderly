import { zodResolver } from "@hookform/resolvers/zod";
import type { User as FirebaseUser } from "firebase/auth";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useUpdatePassword, useUpdateProfile } from "@/src/hooks/useProfile";
import { useProfileImageUpload } from "@/src/hooks/useProfileImageUpload";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { editProfileSchema, type TEditProfileSchema } from "./editProfileZod";
import { profileChanges } from "./profileChanges";

interface ProfileRecord {
  name?: string | null;
  imageUrl?: string | null;
  bio?: string | null;
  travelStyle?: string | null;
}

const toFormValues = (record: ProfileRecord | undefined, firebaseUser: FirebaseUser | null): TEditProfileSchema => ({
  name: record?.name || firebaseUser?.displayName || "",
  photo: null,
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  bio: record?.bio || "",
  travelStyle: record?.travelStyle || "",
});

/** Edit mode of the profile page: the form, the photo picker and saving both. */
export function useProfileForm(record: ProfileRecord | undefined, firebaseUser: FirebaseUser | null) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();
  const { uploadedPhotoURL, setUploadError, resetUpload, ...photo } = useProfileImageUpload();

  const form = useForm<TEditProfileSchema>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: toFormValues(record, firebaseUser),
  });

  // Entering or leaving edit mode, or fresh data, starts over from what is saved.
  useEffect(() => {
    if (!record && !firebaseUser) return;
    form.reset(toFormValues(record, firebaseUser));
    resetUpload(record?.imageUrl || firebaseUser?.photoURL || null);
    setShowPasswordSection(false);
  }, [record, firebaseUser, isEditMode, form, resetUpload]);

  const save = async (values: TEditProfileSchema) => {
    try {
      setError(null);
      setUploadError(null);

      const saved = { ...record, name: record?.name || firebaseUser?.displayName };
      const changes = profileChanges(values, saved, uploadedPhotoURL);
      if (Object.keys(changes).length > 0) await updateProfile.mutateAsync(changes);

      if (values.newPassword && values.currentPassword) {
        await updatePassword.mutateAsync({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        });
      }

      setIsEditMode(false);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to update profile"));
    }
  };

  const cancel = () => {
    setIsEditMode(false);
    setError(null);
  };

  return {
    ...photo,
    form,
    error,
    isEditMode,
    showPasswordSection,
    isSaving: updateProfile.isPending,
    start: () => setIsEditMode(true),
    save,
    cancel,
    togglePasswordSection: () => setShowPasswordSection((shown) => !shown),
  };
}
