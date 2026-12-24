/** Draws the text over as many lines as it needs and returns the y after the last one. */
export function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  options: {
    font: string;
    maxWidth: number;
    lineHeight: number;
    maxLines?: number;
    color?: string;
  }
): number {
  ctx.font = options.font;
  ctx.textAlign = "left";
  ctx.fillStyle = options.color || "#0f172a";
  const lines = wrapText(ctx, text, options.maxWidth, options.maxLines);
  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += options.lineHeight;
  }
  return y;
}

export function getWrappedTextHeight(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  maxWidth: number,
  lineHeight: number,
  maxLines?: number
): number {
  ctx.font = font;
  const lines = wrapText(ctx, text, maxWidth, maxLines);
  return Math.max(lineHeight, lines.length * lineHeight);
}

/** Breaks text into lines that fit `maxWidth`, ending in "..." when `maxLines` cuts it short. */
export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  if (!text?.trim()) {
    return [""];
  }

  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      lines.push(truncateToWidth(ctx, word, maxWidth));
      currentLine = "";
    }

    if (maxLines && lines.length >= maxLines) {
      return addEllipsis(lines, maxLines, ctx, maxWidth);
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  if (maxLines && lines.length > maxLines) {
    return addEllipsis(lines, maxLines, ctx, maxWidth);
  }

  return lines;
}

function addEllipsis(
  lines: string[],
  maxLines: number,
  ctx: CanvasRenderingContext2D,
  maxWidth: number
): string[] {
  const clipped = lines.slice(0, maxLines);
  const last = clipped[maxLines - 1] || "";
  clipped[maxLines - 1] = truncateToWidth(ctx, `${last}...`, maxWidth);
  return clipped;
}

function truncateToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }

  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}...`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}
