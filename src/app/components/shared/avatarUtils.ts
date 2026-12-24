/** The colours people without a photo get; each is light enough for dark initials. */
const PALETTE = ["#fbbf24", "#38bdf8", "#a78bfa", "#fb923c", "#f472b6", "#34d399", "#fda4af", "#a3e635", "#5eead4"];

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** The same colour for the same person everywhere. */
export function paletteFor(key: string): string {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  // Similar keys (people at one email domain) end up close together, so stir the bits before picking.
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39);
  hash = (hash ^ (hash >>> 15)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
