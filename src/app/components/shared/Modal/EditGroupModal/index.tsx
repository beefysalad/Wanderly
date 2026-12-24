import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import type { Group } from "@/src/shared/types";
import { EditGroupHeader } from "./components/EditGroupHeader";
import { EmojiField } from "./components/EmojiField";
import { VibePicker } from "./components/VibePicker";
import type { TEditGroupSchema } from "./editGroupZod";
import { useEditGroupForm } from "./useEditGroupForm";

interface IEditGroupModalProps {
  group: Group;
  onClose: () => void;
}

const EditGroupModal = ({ group, onClose }: IEditGroupModalProps) => {
  const { form, error, colorScheme, emoji, isSaving, onSubmit } = useEditGroupForm(group, onClose);

  return (
    <div className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50'>
      <div className='bg-slate-950 rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden border border-white/10'>
        <EditGroupHeader colorScheme={colorScheme} emoji={emoji} onClose={onClose} />

        {/* Form */}
        <form
          onSubmit={onSubmit}
          className='flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6 space-y-4'
        >
          {/* Group Name */}
          <div className='space-y-3 px-2'>
            <Label className='text-xs font-black uppercase text-slate-500 tracking-widest'>
              Group Name
            </Label>
            <Input
              {...form.register("groupName")}
              placeholder='e.g., Our Adventure 2025'
              className='h-12 bg-slate-900 text-white border-white/5 focus:border-orange-500/50 rounded-xl transition-all'
            />
            {form.formState.errors.groupName && (
              <p className='text-red-400 text-xs font-medium'>
                {form.formState.errors.groupName.message}
              </p>
            )}
          </div>

          <VibePicker
            value={colorScheme}
            onChange={(key) => form.setValue("colorScheme", key as TEditGroupSchema["colorScheme"])}
          />

          <EmojiField value={emoji} onChange={(value) => form.setValue("emoji", value)} />

          {/* General Error Message */}
          {error && (
            <div className='p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm'>
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className='flex gap-4 pt-4 px-2'>
            <Button
              type='button'
              onClick={onClose}
              disabled={isSaving}
              className='flex-1 h-12 bg-slate-900 hover:bg-slate-800 text-slate-400 border border-white/5 rounded-xl font-bold transition-all'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={isSaving}
              className='flex-1 h-12 bg-orange-500 hover:bg-orange-600 text-white font-black rounded-xl shadow-lg shadow-orange-500/10 transition-all active:scale-[0.98]'
            >
              {isSaving ? "Syncing..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditGroupModal;
