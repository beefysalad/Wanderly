"use client";

import { ImageIcon, LoaderCircle } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { Btn } from "../../Kit/Button";
import { FieldError } from "../../Kit/Field";
import type { TExpenseSchema } from "../expenseSchema";
import { useQrImageUpload } from "../useQrImageUpload";

/** Uploads the payer's QR code, and shows it once it's there. */
export function QrField({ form }: { form: UseFormReturn<TExpenseSchema> }) {
  const { uploadingImage, uploadError, handleImageUpload } = useQrImageUpload(form);
  const qrImage = form.watch("qrImage");

  if (qrImage) {
    return (
      <div className='qrshown'>
        <div className='paper-qr'>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrImage} alt='Your QR code' />
        </div>
        <Btn small tone='line' onClick={() => form.setValue("qrImage", "")}>
          Remove QR code
        </Btn>
      </div>
    );
  }

  return (
    <div>
      <label className='qr'>
        {uploadingImage ? <LoaderCircle className='ic spin' /> : <ImageIcon className='ic' />}
        <span>{uploadingImage ? "Uploading…" : "Add your QR code"}</span>
        <input type='file' className='vh' accept='image/*' onChange={handleImageUpload} disabled={uploadingImage} />
      </label>
      <FieldError message={uploadError} />
    </div>
  );
}
