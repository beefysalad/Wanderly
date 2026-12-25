import { safeFileName } from "@/src/lib/export/download";
import type { Group } from "@/src/shared/types";
import type { Dated } from "../../../shared/tripDates";
import { tripPicture } from "../../../shared/tripScheme";
import { loadLogo, loadPicture } from "../image/artwork";
import { loadFamilies } from "../image/canvas";
import { dayKey } from "../tripView";
import { posterContent } from "./content";
import { canvasMeasure, COVER_SIZE, drawPage } from "./draw";
import { layoutPoster } from "./posterLayout";

/** Draws the trip's itinerary as one PNG, or several when it is long. */
export async function makePoster(trip: Dated, group: Group): Promise<File[]> {
  const today = new Date();
  const [families, picture, logo] = await Promise.all([
    loadFamilies(),
    loadPicture(tripPicture(trip, group), COVER_SIZE),
    loadLogo(),
  ]);
  const pages = layoutPoster(posterContent(trip, group.name, today), canvasMeasure(families));
  const name = `${safeFileName(trip.name)}_itinerary_${dayKey(today)}`;

  return Promise.all(
    pages.map(async (page, index) => {
      const blob = await drawPage(page, { picture, logo }, families);
      return new File([blob], `${name}${pages.length > 1 ? `_${index + 1}` : ""}.png`, { type: "image/png" });
    }),
  );
}
