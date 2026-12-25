import { safeFileName } from "@/src/lib/export/download";
import type { Group } from "@/src/shared/types";
import { fullRange, type Dated } from "../../../shared/tripDates";
import { tripPicture } from "../../../shared/tripScheme";
import { loadLogo, loadPicture } from "../image/artwork";
import { loadFamilies } from "../image/canvas";
import type { RecapStats } from "../overview/recapStats";
import { recapLines } from "./content";
import { drawRecap, RECAP_SIZE } from "./draw";

/** Draws a finished trip as one PNG. */
export async function makeRecap(trip: Dated, group: Group, stats: RecapStats, showMoney: boolean): Promise<File> {
  const [families, picture, logo] = await Promise.all([
    loadFamilies(),
    loadPicture(tripPicture(trip, group), RECAP_SIZE),
    loadLogo(),
  ]);
  const text = {
    groupName: group.name,
    name: trip.name,
    when: fullRange(trip, new Date()),
    lines: recapLines(stats, showMoney),
  };
  const blob = await drawRecap(text, { picture, logo }, families);
  return new File([blob], `${safeFileName(trip.name)}_recap.png`, { type: "image/png" });
}
