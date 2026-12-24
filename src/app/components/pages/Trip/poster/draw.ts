import { drawCovering, newCanvas, setFont, toPng, type Artwork, type Families } from "../image/canvas";
import { COVER_HEIGHT, POSTER_WIDTH, type Measure, type PosterPage } from "./posterLayout";

const GROUND = "#071227";
const RULE = "#1e293b";
const LOGO_SIZE = 66;

export const COVER_SIZE = { width: POSTER_WIDTH, height: COVER_HEIGHT };

/** Measures text exactly as it will be drawn. */
export function canvasMeasure(families: Families): Measure {
  const ctx = newCanvas({ width: POSTER_WIDTH, height: 1 });
  return (text, font) => {
    setFont(ctx, font, families);
    return ctx.measureText(text).width;
  };
}

function drawPicture(ctx: CanvasRenderingContext2D, picture: HTMLImageElement) {
  drawCovering(ctx, picture, COVER_SIZE);

  const shade = ctx.createLinearGradient(0, COVER_HEIGHT, 0, 0);
  shade.addColorStop(0, GROUND);
  shade.addColorStop(0.32, `${GROUND}99`);
  shade.addColorStop(0.72, `${GROUND}00`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, POSTER_WIDTH, COVER_HEIGHT);
}

/** Paints one image of the poster. Where everything goes was decided by `layoutPoster`. */
export function drawPage(page: PosterPage, { picture, logo }: Artwork, families: Families): Promise<Blob> {
  const ctx = newCanvas({ width: POSTER_WIDTH, height: page.height });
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

  return toPng(ctx);
}
