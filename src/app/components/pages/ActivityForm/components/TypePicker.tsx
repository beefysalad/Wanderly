import { cssVars } from "../../../shared/Kit/cssVars";
import { ACTIVITY_TYPES, type ActivityType } from "../activityTypes";

/** Four big tiles to say what is being added; the form that follows asks only what that needs. */
export function TypePicker({ onSelect }: { onSelect: (type: ActivityType) => void }) {
  return (
    <div className='types'>
      {(Object.keys(ACTIVITY_TYPES) as ActivityType[]).map((type, index) => {
        const { label, icon: Icon, color, light } = ACTIVITY_TYPES[type];
        return (
          <button
            key={type}
            type='button'
            data-ink={light ? "l" : "d"}
            style={cssVars({ c: color, i: index })}
            onClick={() => onSelect(type)}
          >
            <Icon className='ic' />
            <b>{label}</b>
          </button>
        );
      })}
    </div>
  );
}
