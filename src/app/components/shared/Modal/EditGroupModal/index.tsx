import type { Group } from "@/src/shared/types";
import { BottomSheet } from "../../Kit/BottomSheet";
import { Btn } from "../../Kit/Button";
import { Field, FieldError } from "../../Kit/Field";
import { VibePicker } from "../../Kit/VibePicker";
import { useEditGroupForm } from "./useEditGroupForm";

interface EditGroupModalProps {
  group: Group;
  open: boolean;
  onClose: () => void;
}

/** Changes a group's name, vibe and icon. */
const EditGroupModal = ({ group, open, onClose }: EditGroupModalProps) => {
  const { form, error, colorScheme, emoji, isSaving, onSubmit } = useEditGroupForm(group, onClose);

  return (
    <BottomSheet open={open} onClose={onClose} label='Edit group' busy={isSaving}>
      <h2>Edit group</h2>
      <form onSubmit={onSubmit} noValidate>
        <Field
          label='Group name'
          maxLength={40}
          error={form.formState.errors.groupName?.message}
          {...form.register("groupName")}
        />
        <VibePicker value={colorScheme} onChange={(key) => form.setValue("colorScheme", key)} compact />
        <Field
          label='Icon (optional)'
          hint="Any emoji. Leave it empty for the vibe's own."
          maxLength={2}
          value={emoji ?? ""}
          onChange={(event) => form.setValue("emoji", event.target.value || null)}
        />
        <FieldError message={error} />
        <Btn type='submit' disabled={isSaving}>
          {isSaving ? "Saving…" : "Save changes"}
        </Btn>
      </form>
    </BottomSheet>
  );
};

export default EditGroupModal;
