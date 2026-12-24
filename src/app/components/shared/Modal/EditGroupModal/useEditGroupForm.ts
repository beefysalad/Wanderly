import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useUpdateGroup } from "@/src/hooks/useGroups";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { VIBES, getVibeInfo } from "@/src/lib/utils/groupColors";
import type { Group } from "@/src/shared/types";
import { editGroupSchema, type TEditGroupSchema } from "./editGroupZod";

const toFormValues = (group: Group): TEditGroupSchema => ({
  groupName: group.name,
  colorScheme: (group.colorScheme || "orange") as TEditGroupSchema["colorScheme"],
  emoji: group.emoji || null,
});

export function useEditGroupForm(group: Group, onSaved: () => void) {
  const [error, setError] = useState<string | null>(null);
  const updateGroup = useUpdateGroup();
  const form = useForm<TEditGroupSchema>({
    resolver: zodResolver(editGroupSchema),
    defaultValues: toFormValues(group),
  });

  useEffect(() => {
    form.reset(toFormValues(group));
  }, [group, form]);

  const colorScheme = form.watch("colorScheme");
  const emoji = form.watch("emoji");

  // Follow the vibe's default emoji, unless the user has set a custom one.
  useEffect(() => {
    if (!emoji || Object.values(VIBES).some((vibe) => vibe.emoji === emoji)) {
      form.setValue("emoji", getVibeInfo(colorScheme).emoji);
    }
  }, [colorScheme, form, emoji]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      setError(null);
      await updateGroup.mutateAsync({
        groupId: group.id,
        name: values.groupName,
        colorScheme: values.colorScheme || "orange",
        emoji: values.emoji || null,
      });
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to update group"));
    }
  });

  return { form, error, colorScheme, emoji, isSaving: updateGroup.isPending, onSubmit };
}
