import { cn } from "@/src/lib/utils";
import { SunbirdMark } from "../../../../shared/Site/SiteLogo";
import type { Step } from "../onboardingOptions";
import { STEP_ORDER, continueLabel, stepNumber } from "../onboardingSteps";

interface WizardTopProps {
  step: Step;
  disabled: boolean;
  onSkip: () => void;
}

/** Logo, one progress segment per step, and Skip until the last one. */
export function WizardTop({ step, disabled, onSkip }: WizardTopProps) {
  const current = stepNumber(step);
  return (
    <div className='obt'>
      <span className='logo'>
        <span className='mark'>
          <SunbirdMark />
        </span>
        Wanderly
      </span>
      <div
        className='obp'
        role='progressbar'
        aria-label='Setup'
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={STEP_ORDER.length}
      >
        {STEP_ORDER.map((name, index) => (
          <i key={name} className={cn(index < current && "y")} />
        ))}
      </div>
      {continueLabel(step) ? (
        <button type='button' className='lnk' disabled={disabled} onClick={onSkip}>
          Skip
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}
