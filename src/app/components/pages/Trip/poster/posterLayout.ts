import { wrapText } from "@/src/lib/export/canvasText";
import type { PosterContent, PosterDay } from "./content";

export const POSTER_WIDTH = 1080;
export const COVER_HEIGHT = 750;
const MAX_HEIGHT = 5000;
const PLAIN_TOP = 170;
const FOOTER_HEIGHT = 150;
const GUTTER = 66;
/** Where the plans start, right of the date. */
const PLAN_X = 270;
const DAY_PADDING = 54;
const PLAN_GAP = 44;
/** The least a day's text takes, so its date, weekday and month fit beside it. */
const DATE_HEIGHT = 144;
const MONTH_HEIGHT = 48;

const AMBER = "#fbbf24";
const PAPER = "#f8fafc";
const SOFT = "#cbd5e1";
const MUTE = "#94a3b8";

export interface Font {
  family: "display" | "sans";
  weight: number;
  size: number;
  /** Letter spacing, in px. */
  tracking?: number;
}

export interface PlacedText {
  text: string;
  x: number;
  /** The line the letters stand on. */
  y: number;
  font: Font;
  color: string;
  align?: "right";
}

export interface PosterPage {
  height: number;
  /** Whether the group's picture is at the top. */
  cover: boolean;
  texts: PlacedText[];
  /** Where the thin lines between days go. */
  rules: number[];
  /** The top of the strip with the logo. */
  footerY: number;
}

export type Measure = (text: string, font: Font) => number;

interface Line {
  text: string;
  font: Font;
  color: string;
  height: number;
}

interface DayBlock {
  day: PosterDay;
  /** One group of lines per plan. */
  plans: Line[][];
}

const NAME: Font = { family: "display", weight: 700, size: 198, tracking: -10 };
/** Small enough for the longest name the trip form allows. */
const SMALLEST_NAME = 66;
const WHEN: Font = { family: "sans", weight: 500, size: 48 };
const RUNNING_NAME: Font = { family: "display", weight: 700, size: 60, tracking: -2 };
const DATE: Font = { family: "display", weight: 700, size: 120, tracking: -6 };
const WEEKDAY: Font = { family: "sans", weight: 600, size: 44 };
const TIME: Font = { family: "sans", weight: 600, size: 42 };
const TITLE: Font = { family: "display", weight: 700, size: 60, tracking: -2 };
const DETAIL: Font = { family: "sans", weight: 400, size: 42 };
const FREE: Font = { family: "sans", weight: 400, size: 45 };
const FOOTER: Font = { family: "sans", weight: 400, size: 40 };

const linesHeight = (lines: Line[]) => lines.reduce((sum, line) => sum + line.height, 0);

const plansHeight = (plans: Line[][]) =>
  plans.reduce((sum, lines) => sum + linesHeight(lines), 0) + PLAN_GAP * Math.max(0, plans.length - 1);

const dateHeight = (day: PosterDay) => DATE_HEIGHT + (day.month ? MONTH_HEIGHT : 0);

const blockHeight = ({ day, plans }: DayBlock) => DAY_PADDING * 2 + Math.max(dateHeight(day), plansHeight(plans));

function wrap(measure: Measure, text: string, font: Font, width: number, maxLines: number): string[] {
  return wrapText((part) => measure(part, font), text, width, maxLines);
}

function planLines(measure: Measure, { time, title, detail }: PosterDay["plans"][number]): Line[] {
  const width = POSTER_WIDTH - GUTTER - PLAN_X;
  return [
    { text: time, font: TIME, color: AMBER, height: 54 },
    ...wrap(measure, title, TITLE, width, 3).map((text) => ({ text, font: TITLE, color: PAPER, height: 66 })),
    ...wrap(measure, detail, DETAIL, width, 4).map((text) => ({ text, font: DETAIL, color: SOFT, height: 56 })),
  ];
}

/** A day as one block, or as several when its plans can't share an image. */
function dayBlocks(measure: Measure, day: PosterDay, room: number): DayBlock[] {
  const blocks: DayBlock[] = [{ day, plans: [] }];
  for (const plan of day.plans) {
    const lines = planLines(measure, plan);
    const current = blocks[blocks.length - 1];
    const longer = { day, plans: [...current.plans, lines] };
    if (current.plans.length > 0 && blockHeight(longer) > room) blocks.push({ day, plans: [lines] });
    else current.plans.push(lines);
  }
  return blocks;
}

function placeLines(lines: Line[], x: number, top: number): PlacedText[] {
  let y = top;
  return lines.map(({ text, font, color, height }) => {
    const placed = { text, x, y: y + font.size * 0.8, font, color };
    y += height;
    return placed;
  });
}

function placeBlock({ day, plans }: DayBlock, top: number): PlacedText[] {
  const y = top + DAY_PADDING;
  const texts: PlacedText[] = [
    { text: day.day, x: GUTTER, y: y + 84, font: DATE, color: AMBER },
    { text: day.weekday, x: GUTTER, y: y + 140, font: WEEKDAY, color: SOFT },
  ];
  if (day.month) texts.push({ text: day.month, x: GUTTER, y: y + 140 + MONTH_HEIGHT, font: WEEKDAY, color: MUTE });
  if (plans.length === 0) texts.push({ text: "Free day", x: PLAN_X, y: y + 84, font: FREE, color: MUTE });

  let planY = y;
  for (const lines of plans) {
    texts.push(...placeLines(lines, PLAN_X, planY));
    planY += linesHeight(lines) + PLAN_GAP;
  }
  return texts;
}

/** The trip's name, as large as fits on two lines, standing above its dates at the foot of the picture. */
function placeCover(measure: Measure, { name, when }: PosterContent): PlacedText[] {
  const width = POSTER_WIDTH - GUTTER * 2;
  const sized = (size: number): Font => ({ ...NAME, size, tracking: -size * 0.05 });
  let size = NAME.size;
  // One line at full size, otherwise two at a size where no word has to be cut.
  const fits = () => {
    const lines = wrap(measure, name, sized(size), width, Infinity);
    const whole = lines.join(" ") === name.trim().replace(/\s+/g, " ");
    return whole && lines.length <= (size > 150 ? 1 : 2);
  };
  while (size > SMALLEST_NAME && !fits()) size -= 6;

  const font = sized(size);
  const names = wrap(measure, name, font, width, 2);
  const whens = wrap(measure, when, WHEN, width, 2);
  const whenTop = COVER_HEIGHT - 40 - whens.length * 62;
  return [
    ...names.map((text, index) => ({
      text,
      x: GUTTER,
      y: whenTop - 48 - (names.length - 1 - index) * size * 0.95,
      font,
      color: PAPER,
    })),
    ...placeLines(whens.map((text) => ({ text, font: WHEN, color: SOFT, height: 62 })), GUTTER, whenTop),
  ];
}

/** Decides where every text of the poster goes, over as many images as it needs. */
export function layoutPoster(content: PosterContent, measure: Measure, maxHeight = MAX_HEIGHT): PosterPage[] {
  // What the first image has room for, so that any block fits on any image.
  const blocks = content.days.flatMap((day) => dayBlocks(measure, day, maxHeight - COVER_HEIGHT - FOOTER_HEIGHT));
  const pages: PosterPage[] = [
    { height: 0, cover: true, texts: placeCover(measure, content), rules: [], footerY: COVER_HEIGHT },
  ];

  for (const block of blocks) {
    let page = pages[pages.length - 1];
    if (page.footerY + blockHeight(block) + FOOTER_HEIGHT > maxHeight) {
      const [name] = wrap(measure, content.name, RUNNING_NAME, POSTER_WIDTH - GUTTER * 2, 1);
      page = {
        height: 0,
        cover: false,
        texts: [{ text: name, x: GUTTER, y: 116, font: RUNNING_NAME, color: PAPER }],
        rules: [],
        footerY: PLAIN_TOP,
      };
      pages.push(page);
    }
    if (page.footerY > COVER_HEIGHT || !page.cover) page.rules.push(page.footerY);
    page.texts.push(...placeBlock(block, page.footerY));
    page.footerY += blockHeight(block);
  }

  pages.forEach((page, index) => {
    const number = pages.length > 1 ? `, ${index + 1} of ${pages.length}` : "";
    const room = 560 - measure(number, FOOTER);
    const [group = ""] = wrap(measure, content.groupName, FOOTER, room, 1);
    page.texts.push({
      text: group + number,
      x: POSTER_WIDTH - GUTTER,
      y: page.footerY + 89,
      font: FOOTER,
      color: SOFT,
      align: "right",
    });
    page.rules.push(page.footerY);
    page.height = page.footerY + FOOTER_HEIGHT;
  });
  return pages;
}
