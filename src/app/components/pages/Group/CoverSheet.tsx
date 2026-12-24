import type { Group } from "@/src/shared/types";
import { CoverScene } from "../../shared/Kit/art/GroupPicture";
import { BottomSheet } from "../../shared/Kit/BottomSheet";
import { Btn } from "../../shared/Kit/Button";
import { CoverField } from "../../shared/Kit/CoverField";
import { useCoverSheet } from "./useCoverSheet";

interface CoverSheetProps {
  group: Group;
  open: boolean;
  onClose: () => void;
  onRemove: () => void;
}

/** Shows how a photo looks behind the group's name before it is saved for everyone. */
export function CoverSheet({ group, open, onClose, onRemove }: CoverSheetProps) {
  const { photo, close, save, isSaving } = useCoverSheet(group.id, onClose);

  return (
    <BottomSheet open={open} onClose={close} label='Cover photo' busy={isSaving}>
      <h2>Cover photo</h2>
      <div className='coverview'>
        <CoverScene scheme={group.colorScheme} cover={photo.preview ?? group.coverImage} />
        <span className='shade' />
        <strong>{group.name}</strong>
      </div>
      <CoverField
        label={photo.file || group.coverImage ? "Choose another photo" : "Choose a photo"}
        preparing={photo.preparing}
        disabled={isSaving}
        error={photo.error}
        onPick={photo.pick}
      />
      <div className='row end'>
        {group.coverImage && !photo.file ? (
          <Btn tone='line' onClick={onRemove}>
            Remove photo
          </Btn>
        ) : null}
        <Btn onClick={save} disabled={!photo.file || photo.preparing || isSaving}>
          {isSaving ? "Saving…" : "Use this photo"}
        </Btn>
      </div>
    </BottomSheet>
  );
}
