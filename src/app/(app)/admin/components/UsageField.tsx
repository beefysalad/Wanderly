import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { formatBytes } from "../database/formatBytes";

interface UsageFieldProps {
  label: string;
  bytes: number | undefined;
  index: number;
}

/** How much space something takes. */
export function UsageField({ label, bytes, index }: UsageFieldProps) {
  return (
    <div className='field f-deep' style={cssVars({ i: index })}>
      <span>{label}</span>
      <b className='long'>{bytes === undefined ? "Unknown" : formatBytes(bytes, 1)}</b>
    </div>
  );
}
