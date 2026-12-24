import { cn } from "@/src/lib/utils";
import { cssVars } from "../../../../shared/Kit/cssVars";
import { StepHeading } from "./StepHeading";

/** Sample content that shows what the app does. */
const TOUR = [
  {
    label: "Get everyone in",
    sample: "7XK2QD",
    text: "One code per group. Friends type it and they're in.",
    tone: "f-amber",
  },
  {
    label: "Agree on the plan",
    sample: "9:00 AM, boat to Naked Island",
    text: "One shared schedule, day by day.",
    tone: "f-blue",
    long: true,
  },
  { label: "Settle up", sample: "₱900 each", text: "Say who paid. Wanderly does the split.", tone: "f-paper" },
];

export function TutorialStep() {
  return (
    <>
      <StepHeading title='The short tour' />
      <div className='tour'>
        {TOUR.map(({ label, sample, text, tone, long }, index) => (
          <div key={label} className={cn("field", tone)} style={cssVars({ i: index })}>
            <span>{label}</span>
            <b className={cn(long && "sm")}>{sample}</b>
            <small>{text}</small>
          </div>
        ))}
      </div>
    </>
  );
}
