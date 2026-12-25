import { wrapText } from "@/src/lib/export/canvasText";
import { drawCovering, newCanvas, setFont, toPng, type Artwork, type Families, type Font } from "../image/canvas";
import type { RecapLine } from "./content";

export const RECAP_SIZE = { width: 1080, height: 1350 };

const { width: WIDTH, height: HEIGHT } = RECAP_SIZE;
const GUTTER = 72;
const COLUMN = (WIDTH - GUTTER * 2) / 2;
const ROW = 150;
const LOGO_SIZE = 60;

const GROUND = "#020617";
const AMBER = "#fbbf24";
const INK = "#160c02";
const PAPER = "#f8fafc";
const SOFT = "#cbd5e1";

export interface RecapText {
  groupName: string;
  name: string;
  when: string;
  lines: RecapLine[];
}

/** The trip's name in the biggest size that takes two lines, or cut off after three of the smallest. */
function fitName(ctx: CanvasRenderingContext2D, name: string, families: Families) {
  const sizes = [168, 140, 116, 96];
  for (const size of sizes) {
    const font: Font = { family: "display", weight: 700, size, tracking: -size * 0.05 };
    setFont(ctx, font, families);
    const measure = (text: string) => ctx.measureText(text).width;
    const wrapped = wrapText(measure, name, WIDTH - GUTTER * 2);
    const breaksWord = name.split(/\s+/).some((word) => measure(word) > WIDTH - GUTTER * 2);
    const smallest = size === sizes[sizes.length - 1];
    if ((wrapped.length <= 2 && !breaksWord) || smallest) {
      return { font, lines: wrapText(measure, name, WIDTH - GUTTER * 2, 3) };
    }
  }
  throw new Error("No size for the trip's name");
}

function drawStamp(ctx: CanvasRenderingContext2D, families: Families) {
  ctx.save();
  ctx.translate(WIDTH - 200, 130);
  ctx.rotate((-7 * Math.PI) / 180);
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.roundRect(-130, -46, 260, 92, 26);
  ctx.fill();
  setFont(ctx, { family: "display", weight: 700, size: 50, tracking: -1 }, families);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.fillText("Wrapped", 0, 16);
  ctx.restore();
}

/** Paints the recap from the foot up, so a short one leaves more of the picture free. */
export function drawRecap({ groupName, name, when, lines }: RecapText, { picture, logo }: Artwork, families: Families): Promise<Blob> {
  const ctx = newCanvas(RECAP_SIZE);
  drawCovering(ctx, picture, RECAP_SIZE);

  const shade = ctx.createLinearGradient(0, HEIGHT, 0, 0);
  shade.addColorStop(0, GROUND);
  shade.addColorStop(0.42, `${GROUND}e6`);
  shade.addColorStop(0.74, `${GROUND}66`);
  shade.addColorStop(1, `${GROUND}1a`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const write = (text: string, x: number, y: number, font: Font, color: string) => {
    setFont(ctx, font, families);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };
  const small: Font = { family: "sans", weight: 500, size: 38 };

  const footer = HEIGHT - 70;
  ctx.drawImage(logo, GUTTER, footer - 46, LOGO_SIZE, LOGO_SIZE);
  write("Wanderly", GUTTER + LOGO_SIZE + 16, footer, { family: "display", weight: 700, size: 46, tracking: -1.4 }, PAPER);

  const rows = Math.ceil(lines.length / 2);
  const sumsTop = footer - 110 - rows * ROW;
  lines.forEach(({ value, label }, index) => {
    const x = GUTTER + (index % 2) * COLUMN;
    const y = sumsTop + Math.floor(index / 2) * ROW;
    const font: Font = { family: "display", weight: 700, size: 84, tracking: -3 };
    setFont(ctx, font, families);
    const fits = Math.min(1, (COLUMN - 24) / ctx.measureText(value).width);
    write(value, x, y + 76, { ...font, size: font.size * fits, tracking: -3 * fits }, AMBER);
    write(label, x, y + 122, { ...small, size: 34 }, SOFT);
  });

  write(when, GUTTER, sumsTop - 40, small, SOFT);
  const title = fitName(ctx, name, families);
  const lineHeight = title.font.size * 0.92;
  title.lines
    .toReversed()
    .forEach((line, index) => write(line, GUTTER, sumsTop - 110 - index * lineHeight, title.font, PAPER));

  setFont(ctx, small, families);
  const [intro] = wrapText((text) => ctx.measureText(text).width, `${groupName} went to`, WIDTH - GUTTER * 2, 1);
  write(intro, GUTTER, sumsTop - 110 - title.lines.length * lineHeight - 14, small, SOFT);

  drawStamp(ctx, families);
  return toPng(ctx);
}
