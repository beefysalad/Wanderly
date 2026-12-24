import { useSetGroupCover } from "@/src/hooks/useGroups";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { useCoverPhoto } from "../../shared/Kit/useCoverPhoto";

/** Picks a new cover for a group and saves it. */
export function useCoverSheet(groupId: string, onClose: () => void) {
  const photo = useCoverPhoto();
  const setCover = useSetGroupCover();

  const close = () => {
    photo.clear();
    onClose();
  };

  const save = async () => {
    if (!photo.file) return;
    photo.setError(null);
    try {
      await setCover.mutateAsync({ groupId, file: photo.file });
      close();
    } catch (err) {
      photo.setError(apiErrorMessage(err, "Couldn't save that photo. Please try again."));
    }
  };

  return { photo, close, save, isSaving: setCover.isPending };
}
