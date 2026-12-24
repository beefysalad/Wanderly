import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCreateGroup, useSetGroupCover } from "@/src/hooks/useGroups";
import { logger } from "@/src/lib/logger";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { getVibeInfo } from "@/src/lib/utils/groupColors";
import { useCoverPhoto } from "../../shared/Kit/useCoverPhoto";
import { createGroupSchema, type TCreateGroupSchema } from "./createGroupZod";

/** Creates the group first, then uploads its cover: a photo that fails mustn't lose the group. */
export function useCreateGroupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const createGroup = useCreateGroup();
  const setCover = useSetGroupCover();
  const photo = useCoverPhoto();
  const form = useForm<TCreateGroupSchema>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { groupName: "", colorScheme: "blue" },
  });
  const colorScheme = form.watch("colorScheme");
  const vibe = getVibeInfo(colorScheme);

  const uploadCover = async (groupId: string, file: File) => {
    try {
      await setCover.mutateAsync({ groupId, file });
    } catch (err) {
      logger.error("Failed to upload a new group's cover", err);
      toast.error("Your group is ready, but the photo didn't upload. You can add it from the group's menu.");
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      const { group } = await createGroup.mutateAsync({
        name: values.groupName,
        colorScheme: values.colorScheme,
        emoji: vibe.emoji,
      });
      if (photo.file) await uploadCover(group.id, photo.file);
      router.push(`/group/${group.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to create group"));
    }
  });

  return {
    form,
    photo,
    colorScheme,
    vibe,
    error,
    onSubmit,
    // Stays true after saving, until the new group opens.
    isBusy: createGroup.isPending || createGroup.isSuccess,
  };
}
