import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { logger } from "@/src/lib/logger";
import { VibePicture } from "../../../shared/Kit/art/VibePicture";
import type { Picture } from "../../../shared/tripScheme";
import { COVER_HEIGHT, POSTER_WIDTH } from "./posterLayout";

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function loadCover(url: string): Promise<HTMLImageElement> {
  // The browser's cached copy came from an <img>, without the headers that let a canvas be saved.
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Cover request failed with status ${response.status}`);
  const address = URL.createObjectURL(await response.blob());
  try {
    return await loadImage(address);
  } finally {
    URL.revokeObjectURL(address);
  }
}

/** The trip's landscape, drawn by the same component the app shows. */
async function loadLandscape(scheme?: string | null): Promise<HTMLImageElement> {
  const holder = document.createElement("div");
  const root = createRoot(holder);
  flushSync(() => root.render(<VibePicture scheme={scheme} />));
  const svg = holder.querySelector("svg");
  svg?.setAttribute("width", String(POSTER_WIDTH));
  svg?.setAttribute("height", String(COVER_HEIGHT));
  const markup = svg ? new XMLSerializer().serializeToString(svg) : "";
  root.unmount();
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);
}

/** The trip's cover photo, or its landscape when there is none or it can't be loaded. */
export async function loadPicture({ colorScheme, coverImage }: Picture): Promise<HTMLImageElement> {
  if (coverImage) {
    try {
      return await loadCover(coverImage);
    } catch (error) {
      logger.warn("Failed to load the cover for the itinerary image", { error });
    }
  }
  return loadLandscape(colorScheme);
}

export const loadLogo = () => loadImage("/wanderly.svg");
