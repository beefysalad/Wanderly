import { Camera } from "lucide-react";
import { Btn } from "../../../../shared/Kit/Button";
import { Field, FieldError } from "../../../../shared/Kit/Field";
import { UserAvatar } from "../../../../shared/UserAvatar";
import type { useOnboardingWizard } from "../useOnboardingWizard";
import { StepHeading } from "./StepHeading";

interface IdentityStepProps {
  wizard: ReturnType<typeof useOnboardingWizard>;
  colorKey: string;
}

/** A photo and the top of the bucket list; both can be left empty. */
export function IdentityStep({ wizard, colorKey }: IdentityStepProps) {
  const { displayName, imageUrl, isUploading, uploadError, fileInputRef } = wizard;
  return (
    <>
      <StepHeading title="Let's put a face to you" lead='So your crew knows who paid for dinner.' />
      <div className='photo'>
        <UserAvatar name={displayName || "?"} colorKey={colorKey} imageUrl={imageUrl} size='xxl' />
        <Btn icon={Camera} tone='line' disabled={isUploading} onClick={() => fileInputRef.current?.click()}>
          {isUploading ? "Uploading…" : imageUrl ? "Change photo" : "Add a photo"}
        </Btn>
        <input
          type='file'
          ref={fileInputRef}
          accept='image/*'
          onChange={wizard.handleImageUpload}
          disabled={isUploading}
          hidden
        />
      </div>
      <FieldError message={uploadError} />
      <Field
        label='Bucket list top pick'
        placeholder='e.g. Kyoto, Japan'
        maxLength={100}
        value={wizard.bucketList}
        onChange={(event) => wizard.setBucketList(event.target.value)}
      />
    </>
  );
}
