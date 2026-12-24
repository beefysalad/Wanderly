import { COVER_HEIGHT, POSTER_WIDTH, type Font, type Measure, type PosterPage } from "./posterLayout";

const GROUND = "#071227";
const RULE = "#1e293b";
const LOGO_SIZE = 66;

export type Families = Record<Font["family"], string>;

export interface Artwork {
  picture: HTMLImageElement;
  logo: HTMLImageElement;
}

function setFont(ctx: CanvasRenderingContext2D, { family, weight, size, tracking = 0 }: Font, families: Families) {
  ctx.font = `${weight} ${size}px ${families[family]}`;
  ctx.letterSpacing = `${tracking}px`;
}

function newCanvas(height: number): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to create canvas context");
  return ctx;
}

/** Measures text exactly as it will be drawn. */
export function canvasMeasure(families: Families): Measure {
  const ctx = newCanvas(1);
  return (text, font) => {
    setFont(ctx, font, families);
    return ctx.measureText(text).width;
  };
}

function drawPicture(ctx: CanvasRenderingContext2D, picture: HTMLImageElement) {
  const scale = Math.max(POSTER_WIDTH / picture.naturalWidth, COVER_HEIGHT / picture.naturalHeight);
  const width = picture.naturalWidth * scale;
  const height = picture.naturalHeight * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, POSTER_WIDTH, COVER_HEIGHT);
  ctx.clip();
  ctx.drawImage(picture, (POSTER_WIDTH - width) / 2, (COVER_HEIGHT - height) / 2, width, height);

  const shade = ctx.createLinearGradient(0, COVER_HEIGHT, 0, 0);
  shade.addColorStop(0, GROUND);
  shade.addColorStop(0.32, `${GROUND}99`);
  shade.addColorStop(0.72, `${GROUND}00`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, POSTER_WIDTH, COVER_HEIGHT);
  ctx.restore();
}

/** Paints one image of the poster. Where everything goes was decided by `layoutPoster`. */
export function drawPage(page: PosterPage, { picture, logo }: Artwork, families: Families): Promise<Blob> {
  const ctx = newCanvas(page.height);
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, POSTER_WIDTH, page.height);
  if (page.cover) drawPicture(ctx, picture);

  ctx.fillStyle = RULE;
  for (const y of page.rules) ctx.fillRect(0, y, POSTER_WIDTH, 3);

  for (const { text, x, y, font, color, align } of page.texts) {
    setFont(ctx, font, families);
    ctx.textAlign = align ?? "left";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  ctx.drawImage(logo, 66, page.footerY + 42, LOGO_SIZE, LOGO_SIZE);
  setFont(ctx, { family: "display", weight: 700, size: 51, tracking: -1.5 }, families);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f8fafc";
  ctx.fillText("Wanderly", 66 + LOGO_SIZE + 18, page.footerY + 92);

  return new Promise((resolve, reject) => {
    ctx.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Failed to create image"))), "image/png");
  });
}
