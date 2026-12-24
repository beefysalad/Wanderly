import { Bar } from "@/src/app/components/shared/Kit/Bar";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { formatBytes } from "../database/formatBytes";

interface UsageFieldProps {
  id: string;
  label: string;
  bytes: number | undefined;
  /** Percent of the plan used; left out where there is no known limit. */
  percent?: number;
  limit?: number;
  index: number;
}

/** How much of something is stored, with a bar when there's a limit to compare it to. */
export function UsageField({ id, label, bytes, percent, limit, index }: UsageFieldProps) {
  return (
    <div className='field f-deep' style={cssVars({ i: index })}>
      <span>{label}</span>
      <b className='long'>{bytes === undefined ? "Unknown" : formatBytes(bytes, 1)}</b>
      {limit ? <small>of {formatBytes(limit, 1)}</small> : null}
      {percent === undefined ? null : (
        <Bar id={id} share={percent / 100} color={percent > 90 ? "#f87171" : percent > 70 ? "#fbbf24" : "#38bdf8"} />
      )}
    </div>
  );
}
