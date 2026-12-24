"use client";
import { useCallback, useRef, useState } from "react";
import { useImageUpload } from "./useImageUpload";

/** The profile photo picker: previews the chosen file and holds its URL until the form is saved. */
export function useProfileImageUpload() {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadedPhotoURL, setUploadedPhotoURL] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showPreview = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const { uploading, uploadError, setUploadError, handleImageUpload } = useImageUpload({
    folder: "users/avatars",
    onStart: showPreview,
    onUploaded: setUploadedPhotoURL,
  });

  const resetUpload = useCallback(
    (initialPreview: string | null) => {
      setPhotoPreview(initialPreview);
      setUploadedPhotoURL(null);
      setUploadError(null);
    },
    [setUploadError],
  );

  return {
    fileInputRef,
    photoPreview,
    uploadedPhotoURL,
    uploadingImage: uploading,
    uploadError,
    setUploadError,
    handleImageUpload,
    resetUpload,
  };
}
