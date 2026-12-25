import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { CoverScene } from "./art/GroupPicture";
import { BottomSheet } from "./BottomSheet";
import { Btn } from "./Button";
import { CoverField } from "./CoverField";
import { useCoverPhoto } from "./useCoverPhoto";

interface CoverSheetProps {
  /** The group's or trip's name, shown on the preview. */
  name: string;
  scheme?: string | null;
  /** The photo it has now. */
  cover?: string;
  open: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (file: File) => Promise<unknown>;
  onRemove: () => void;
}

/** Shows how a photo looks behind a group's or trip's name before it is saved for everyone. */
export function CoverSheet({ name, scheme, cover, open, saving, onClose, onSave, onRemove }: CoverSheetProps) {
  const photo = useCoverPhoto();

  const close = () => {
    photo.clear();
    onClose();
  };

  const save = async () => {
    if (!photo.file) return;
    photo.setError(null);
    try {
      await onSave(photo.file);
      close();
    } catch (error) {
      photo.setError(apiErrorMessage(error, "Couldn't save that photo. Please try again."));
    }
  };

  return (
    <BottomSheet open={open} onClose={close} label='Cover photo' busy={saving}>
      <h2>Cover photo</h2>
      <div className='coverview'>
        <CoverScene scheme={scheme} cover={photo.preview ?? cover} />
        <span className='shade' />
        <strong>{name}</strong>
      </div>
      <CoverField
        label={photo.file || cover ? "Choose another photo" : "Choose a photo"}
        preparing={photo.preparing}
        disabled={saving}
        error={photo.error}
        onPick={photo.pick}
      />
      <div className='row end'>
        {cover && !photo.file ? (
          <Btn tone='line' onClick={onRemove}>
            Remove photo
          </Btn>
        ) : null}
        <Btn onClick={save} disabled={!photo.file || photo.preparing || saving}>
          {saving ? "Saving…" : "Use this photo"}
        </Btn>
      </div>
    </BottomSheet>
  );
}
