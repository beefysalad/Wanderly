import { useCallback } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useImageUpload } from "@/src/hooks/useImageUpload";
import type { TExpenseSchema } from "./expenseSchema";

/** Uploads the payment QR code and stores its URL in the expense form. */
export function useQrImageUpload(form: UseFormReturn<TExpenseSchema>) {
  const { setValue } = form;
  const onUploaded = useCallback((url: string) => setValue("qrImage", url), [setValue]);
  const { uploading, uploadError, handleImageUpload } = useImageUpload({ folder: "expenses/qr-codes", onUploaded });

  return { uploadingImage: uploading, uploadError, handleImageUpload };
}
