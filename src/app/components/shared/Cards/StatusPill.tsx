import { cn } from "@/src/lib/utils";
import { getTripStatus } from "@/src/lib/utils/tripStatus";

/** A trip's status in its colour. */
export function StatusPill({ status }: { status?: string }) {
  const { key, label } = getTripStatus(status);
  return <span className={cn("pill", `s-${key}`)}>{label}</span>;
}
