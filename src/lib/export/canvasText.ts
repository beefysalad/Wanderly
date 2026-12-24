/** Cuts a word into pieces that fit, for links and other words wider than a line. */
function breakWord(measure: (text: string) => number, word: string, maxWidth: number): string[] {
  const pieces: string[] = [];
  let piece = "";
  for (const character of word) {
    if (piece && measure(piece + character) > maxWidth) {
      pieces.push(piece);
      piece = "";
    }
    piece += character;
  }
  return [...pieces, piece];
}

function withEllipsis(measure: (text: string) => number, line: string, maxWidth: number): string {
  const characters = [...line];
  while (characters.length > 0 && measure(`${characters.join("")}…`) > maxWidth) characters.pop();
  return `${characters.join("").trimEnd()}…`;
}

/** Breaks text into lines that fit `maxWidth`, ending in "…" when `maxLines` cuts it short. */
export function wrapText(
  measure: (text: string) => number,
  text: string,
  maxWidth: number,
  maxLines = Infinity,
): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text.split(/\s+/).filter(Boolean)) {
    const longer = line ? `${line} ${word}` : word;
    if (measure(longer) <= maxWidth) {
      line = longer;
      continue;
    }
    if (line) lines.push(line);
    const pieces = breakWord(measure, word, maxWidth);
    lines.push(...pieces.slice(0, -1));
    line = pieces[pieces.length - 1];
  }
  if (line) lines.push(line);

  if (lines.length <= maxLines) return lines;
  return [...lines.slice(0, maxLines - 1), withEllipsis(measure, lines[maxLines - 1], maxWidth)];
}
