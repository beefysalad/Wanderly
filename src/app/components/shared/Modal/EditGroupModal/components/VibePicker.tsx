import { Label } from "@/src/components/ui/label";
import { cn } from "@/src/lib/utils";
import { VIBES } from "@/src/lib/utils/groupColors";
import { getGroupTheme } from "@/src/lib/utils/groupTheme";

interface VibePickerProps {
  value: string;
  onChange: (key: string) => void;
}

export function VibePicker({ value, onChange }: VibePickerProps) {
  return (
    <div className='space-y-3 px-2'>
      <Label className='text-xs font-black uppercase text-slate-500 tracking-widest'>
        Select Vibe
      </Label>
      <div className='grid grid-cols-2 gap-3 pb-2'>
        {Object.entries(VIBES).map(([key, vibe]) => {
          const vibeTheme = getGroupTheme(key);
          const isSelected = value === key;

          return (
            <button
              key={key}
              type='button'
              onClick={() => onChange(key)}
              className={`group relative flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 text-left ${
                isSelected
                  ? "bg-slate-900 border-orange-500/50 shadow-lg shadow-orange-500/5"
                  : "bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60"
              }`}
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center text-sm",
                  isSelected ? vibeTheme.dot : "bg-slate-800",
                )}
              >
                {vibe.emoji}
              </div>
              <div>
                <h4
                  className={`font-bold text-[11px] ${isSelected ? "text-white" : "text-slate-400"}`}
                >
                  {vibe.name}
                </h4>
                <p className='text-[8px] text-slate-500 leading-tight line-clamp-1'>
                  {vibe.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
