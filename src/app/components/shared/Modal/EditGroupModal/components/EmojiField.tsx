import { X } from "lucide-react";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";

interface EmojiFieldProps {
  value?: string | null;
  onChange: (emoji: string | null) => void;
}

/** Overrides the vibe's own emoji; clearing it goes back to the vibe's. */
export function EmojiField({ value, onChange }: EmojiFieldProps) {
  return (
    <div className='space-y-3 px-2'>
      <Label className='text-xs font-black uppercase text-slate-500 tracking-widest'>
        Custom Icon{" "}
        <span className='text-[10px] lowercase font-normal opacity-50'>
          (optional)
        </span>
      </Label>
      <div className='flex items-center gap-2'>
        <Input
          type='text'
          placeholder='Type a custom emoji...'
          maxLength={2}
          value={value || ""}
          onChange={(e) => onChange(e.target.value || null)}
          className='h-10 bg-slate-900 text-white border-white/5 focus:border-orange-500/50 rounded-lg'
        />
        {value && (
          <button
            type='button'
            onClick={() => onChange(null)}
            className='p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors border border-white/5'
            title='Clear custom emoji'
          >
            <X className='w-4 h-4' />
          </button>
        )}
      </div>
    </div>
  );
}
