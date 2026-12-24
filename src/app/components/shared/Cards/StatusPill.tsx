import { cn } from "@/src/lib/utils";
import type { Trip } from "@/src/shared/types";
import { STAGE_LABEL, tripStage } from "../tripStage";

/** The stage a trip is in, in its colour. */
export function StatusPill({ trip, today }: { trip: Trip; today: Date }) {
  const stage = tripStage(trip, today);
  return <span className={cn("pill", `s-${stage}`)}>{STAGE_LABEL[stage]}</span>;
}
