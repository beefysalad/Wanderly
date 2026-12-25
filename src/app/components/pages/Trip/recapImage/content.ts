import { formatPeso } from "@/src/lib/utils/money";
import type { RecapStats } from "../overview/recapStats";

export interface RecapLine {
  value: string;
  label: string;
}

/** The numbers on the recap, for the card and the image. Never names anyone, as the image may leave the group. */
export function recapLines({ days, people, total, average }: RecapStats, showMoney: boolean): RecapLine[] {
  const lines = [
    { value: String(days), label: days === 1 ? "day" : "days" },
    { value: String(people), label: people === 1 ? "person made it" : "people made it" },
  ];
  if (showMoney && total > 0) lines.push({ value: formatPeso(total), label: "spent together" });
  if (showMoney && average !== null) lines.push({ value: formatPeso(average), label: "average each" });
  return lines;
}
