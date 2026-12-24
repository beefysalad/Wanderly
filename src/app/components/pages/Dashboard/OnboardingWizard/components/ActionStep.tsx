import Link from "next/link";
import { DEMO_GROUP_CODE } from "@/src/app/api/groups/demoTrip";
import { cssVars } from "../../../../shared/Kit/cssVars";
import { StepHeading } from "./StepHeading";

interface ActionStepProps {
  disabled: boolean;
  onChoose: (nextAction: "CREATE_GROUP" | "JOIN_GROUP") => void;
}

/** Start a group or join one; either finishes onboarding first. */
export function ActionStep({ disabled, onChoose }: ActionStepProps) {
  return (
    <>
      <StepHeading title="You're all set. Where to?" />
      <div className='tour two2'>
        <button
          type='button'
          className='field f-amber'
          disabled={disabled}
          style={cssVars({ i: 0 })}
          onClick={() => onChoose("CREATE_GROUP")}
        >
          <span>Plan a trip</span>
          <b className='sm'>Create a group</b>
          <small>Start from scratch</small>
        </button>
        <button
          type='button'
          className='field f-paper'
          disabled={disabled}
          style={cssVars({ i: 1 })}
          onClick={() => onChoose("JOIN_GROUP")}
        >
          <span>Join a crew</span>
          <b className='sm'>Enter a code</b>
          <small>Your friends already started</small>
        </button>
      </div>
      <Link className='lnk' href={`/guest/join?code=${DEMO_GROUP_CODE}`}>
        Look around the sample trip first
      </Link>
    </>
  );
}
