import { logger } from "@/src/lib/logger";

export interface Font {
  family: "display" | "sans";
  weight: number;
  size: number;
  /** Letter spacing, in px. */
  tracking?: number;
}

export type Families = Record<Font["family"], string>;

export interface Artwork {
  picture: HTMLImageElement;
  logo: HTMLImageElement;
}

export interface Size {
  width: number;
  height: number;
}

/** The app's own fonts, ready to draw with. A canvas doesn't wait for a font the way a page does. */
export async function loadFamilies(): Promise<Families> {
  const styles = getComputedStyle(document.querySelector(".app") ?? document.body);
  const family = (name: string) => [styles.getPropertyValue(name).trim(), "system-ui", "sans-serif"].filter(Boolean).join(", ");
  const families = { display: family("--font-familjen"), sans: family("--font-geist-sans") };
  try {
    await Promise.all([
      document.fonts.load(`700 60px ${families.display}`),
      ...[400, 500, 600].map((weight) => document.fonts.load(`${weight} 42px ${families.sans}`)),
    ]);
  } catch (error) {
    logger.warn("Failed to load fonts for an image", { error });
  }
  return families;
}

export function setFont(ctx: CanvasRenderingContext2D, { family, weight, size, tracking = 0 }: Font, families: Families) {
  ctx.font = `${weight} ${size}px ${families[family]}`;
  ctx.letterSpacing = `${tracking}px`;
}

export function newCanvas({ width, height }: Size): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to create canvas context");
  return ctx;
}

/** Fills the top of the canvas with a picture, cropping what doesn't fit. */
export function drawCovering(ctx: CanvasRenderingContext2D, picture: HTMLImageElement, area: Size) {
  const scale = Math.max(area.width / picture.naturalWidth, area.height / picture.naturalHeight);
  const width = picture.naturalWidth * scale;
  const height = picture.naturalHeight * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, area.width, area.height);
  ctx.clip();
  ctx.drawImage(picture, (area.width - width) / 2, (area.height - height) / 2, width, height);
  ctx.restore();
}

export function toPng(ctx: CanvasRenderingContext2D): Promise<Blob> {
  return new Promise((resolve, reject) => {
    ctx.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Failed to create image"))), "image/png");
  });
}
