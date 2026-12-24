import { zodResolver } from "@hookform/resolvers/zod";
import type { User as FirebaseUser } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useUpdatePassword, useUpdateProfile } from "@/src/hooks/useProfile";
import { useProfileImageUpload } from "@/src/hooks/useProfileImageUpload";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { composeProfileBio, parseProfileBio } from "../Dashboard/OnboardingWizard/onboardingProfile";
import { editProfileSchema, type TEditProfileSchema } from "./editProfileZod";
import { profileChanges } from "./profileChanges";

export interface ProfileRecord {
  name?: string | null;
  imageUrl?: string | null;
  bio?: string | null;
  travelStyle?: string | null;
}

const toFormValues = (record: ProfileRecord | undefined, firebaseUser: FirebaseUser | null): TEditProfileSchema => {
  const { about, bucketList } = parseProfileBio(record?.bio);
  return {
    name: record?.name || firebaseUser?.displayName || "",
    photo: null,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    bio: about,
    bucketList: bucketList ?? "",
    travelStyle: record?.travelStyle || "",
  };
};

/** The edit profile form: its fields, the photo picker, and saving both. */
export function useEditProfile(record: ProfileRecord | undefined, firebaseUser: FirebaseUser | null) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();
  const { uploadedPhotoURL, setUploadError, resetUpload, ...photo } = useProfileImageUpload();

  const form = useForm<TEditProfileSchema>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: toFormValues(record, firebaseUser),
  });

  // Fresh data starts over from what is saved.
  useEffect(() => {
    if (!record && !firebaseUser) return;
    form.reset(toFormValues(record, firebaseUser));
    resetUpload(record?.imageUrl || firebaseUser?.photoURL || null);
  }, [record, firebaseUser, form, resetUpload]);

  const save = async (values: TEditProfileSchema) => {
    try {
      setError(null);
      setUploadError(null);
      const before = parseProfileBio(record?.bio);
      const bioEdited = values.bio !== before.about || values.bucketList !== (before.bucketList ?? "");
      const bio = bioEdited
        ? composeProfileBio(values.bio ?? "", values.bucketList ?? "", before.crew)
        : (record?.bio ?? "");
      const saved = { ...record, name: record?.name || firebaseUser?.displayName };

      const changes = profileChanges({ ...values, bio }, saved, uploadedPhotoURL);
      if (Object.keys(changes).length > 0) await updateProfile.mutateAsync(changes);
      if (values.newPassword && values.currentPassword) {
        await updatePassword.mutateAsync({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        });
      }
      router.push("/profile", { transitionTypes: ["nav-back"] });
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to update profile"));
    }
  };

  return {
    ...photo,
    form,
    error,
    showPasswordSection,
    isSaving: updateProfile.isPending || updatePassword.isPending,
    save,
    togglePasswordSection: () => {
      form.resetField("currentPassword");
      form.resetField("newPassword");
      form.resetField("confirmPassword");
      setShowPasswordSection((shown) => !shown);
    },
  };
}
