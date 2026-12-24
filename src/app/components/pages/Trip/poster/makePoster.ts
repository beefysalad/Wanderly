import { safeFileName } from "@/src/lib/export/download";
import { logger } from "@/src/lib/logger";
import type { Group } from "@/src/shared/types";
import type { Dated } from "../../../shared/tripDates";
import { tripPicture } from "../../../shared/tripScheme";
import { dayKey } from "../tripView";
import { loadLogo, loadPicture } from "./artwork";
import { posterContent } from "./content";
import { canvasMeasure, drawPage, type Families } from "./draw";
import { layoutPoster } from "./posterLayout";

/** The app's own fonts, ready to draw with. A canvas doesn't wait for a font the way a page does. */
async function loadFamilies(): Promise<Families> {
  const styles = getComputedStyle(document.querySelector(".app") ?? document.body);
  const family = (name: string) => [styles.getPropertyValue(name).trim(), "system-ui", "sans-serif"].filter(Boolean).join(", ");
  const families = { display: family("--font-familjen"), sans: family("--font-geist-sans") };
  try {
    await Promise.all([
      document.fonts.load(`700 60px ${families.display}`),
      ...[400, 500, 600].map((weight) => document.fonts.load(`${weight} 42px ${families.sans}`)),
    ]);
  } catch (error) {
    logger.warn("Failed to load fonts for the itinerary image", { error });
  }
  return families;
}

/** Draws the trip's itinerary as one PNG, or several when it is long. */
export async function makePoster(trip: Dated, group: Group): Promise<File[]> {
  const today = new Date();
  const [families, picture, logo] = await Promise.all([loadFamilies(), loadPicture(tripPicture(trip, group)), loadLogo()]);
  const pages = layoutPoster(posterContent(trip, group.name, today), canvasMeasure(families));
  const name = `${safeFileName(trip.name)}_itinerary_${dayKey(today)}`;

  return Promise.all(
    pages.map(async (page, index) => {
      const blob = await drawPage(page, { picture, logo }, families);
      return new File([blob], `${name}${pages.length > 1 ? `_${index + 1}` : ""}.png`, { type: "image/png" });
    }),
  );
}
