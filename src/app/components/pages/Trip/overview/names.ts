const AND = new Intl.ListFormat("en", { type: "conjunction" });

/** "Ana", "Ana and Ben", "Ana, Ben, and Cy", or "Ana, Ben, and 3 others" once it gets long. */
export function listNames(names: string[], max = 4): string {
  if (names.length <= max) return AND.format(names);
  const shown = names.slice(0, max - 1);
  return AND.format([...shown, `${names.length - shown.length} others`]);
}
