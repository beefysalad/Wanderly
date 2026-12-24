import { cssVars } from "../../../../shared/Kit/cssVars";
import type { Choice } from "../onboardingOptions";

interface ChoicesProps {
  options: Choice[];
  isPicked: (id: string) => boolean;
  onPick: (id: string) => void;
}

/** A grid of options that turn amber when picked. */
export function Choices({ options, isPicked, onPick }: ChoicesProps) {
  return (
    <div className='choices'>
      {options.map(({ id, icon: Icon, label, desc }, index) => (
        <button
          key={id}
          type='button'
          aria-pressed={isPicked(id)}
          onClick={() => onPick(id)}
          style={cssVars({ i: index })}
        >
          <Icon className='ic' />
          <b>{label}</b>
          <small>{desc}</small>
        </button>
      ))}
    </div>
  );
}
