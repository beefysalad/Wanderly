import { ImageIcon, LoaderCircle } from "lucide-react";
import type { ChangeEvent } from "react";
import { FieldError } from "./Field";

interface CoverFieldProps {
  label: string;
  /** Opening the photo that was just picked. */
  preparing: boolean;
  disabled?: boolean;
  error?: string | null;
  onPick: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** The button that picks a cover photo from the phone or laptop. */
export function CoverField({ label, preparing, disabled, error, onPick }: CoverFieldProps) {
  return (
    <div>
      <label className='qr'>
        {preparing ? <LoaderCircle className='ic spin' /> : <ImageIcon className='ic' />}
        <span>{preparing ? "Opening…" : label}</span>
        <input type='file' className='vh' accept='image/*' onChange={onPick} disabled={preparing || disabled} />
      </label>
      <FieldError message={error} />
    </div>
  );
}
