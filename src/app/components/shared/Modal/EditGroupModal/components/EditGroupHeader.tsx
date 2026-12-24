import { X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { getVibeInfo } from "@/src/lib/utils/groupColors";
import { getGroupTheme } from "@/src/lib/utils/groupTheme";

interface EditGroupHeaderProps {
  colorScheme: string;
  emoji?: string | null;
  onClose: () => void;
}

/** The modal's title over the colour of the vibe being edited. */
export function EditGroupHeader({ colorScheme, emoji, onClose }: EditGroupHeaderProps) {
  const theme = getGroupTheme(colorScheme);
  const vibe = getVibeInfo(colorScheme);

  return (
    <div className='flex-shrink-0 p-8 relative overflow-hidden'>
      <div className={cn("absolute inset-0 opacity-20", theme.dot)} />
      <div className='absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-950 to-transparent' />

      <div className='relative z-10 flex items-center justify-between'>
        <div className='flex items-center gap-4'>
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-xl border border-white/20",
              theme.dot,
            )}
          >
            {emoji || vibe.emoji}
          </div>
          <div>
            <h2 className='text-2xl font-black text-white tracking-tight'>
              Edit Group
            </h2>
            <div className='flex items-center gap-2 mt-1'>
              <span className={cn("w-2 h-2 rounded-full animate-pulse", theme.dot)}></span>
              <span className='text-[10px] font-black uppercase text-slate-400 tracking-widest'>
                {vibe.name} Vibe
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className='p-2 hover:bg-white/5 rounded-xl transition-colors flex-shrink-0 text-slate-400 hover:text-white border border-transparent hover:border-white/5'
          title='Close'
        >
          <X className='w-5 h-5' />
        </button>
      </div>
    </div>
  );
}
