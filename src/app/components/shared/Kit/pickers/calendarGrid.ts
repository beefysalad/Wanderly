/** "2026-12-24" as that day in local time; null when it isn't a date. */
export function parseDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

/** A local day as "2026-12-24", the way date inputs write it. */
export function dayValue(date: Date): string {
  const pad = (part: number, length = 2) => String(part).padStart(length, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The days of a month as values; `null` pads up to the first weekday (Sunday first). */
export function monthGrid(year: number, month: number): (string | null)[] {
  const blanks = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: days }, (_, index) => dayValue(new Date(year, month, index + 1))),
  ];
}

export function addDays(value: string, days: number): string {
  const date = parseDay(value);
  return date ? dayValue(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)) : value;
}

const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** The day an arrow key moves to; null for any other key or for a day before `min`. */
export function dayForKey(value: string, key: string, min = ""): string | null {
  const step = KEY_STEPS[key];
  if (!step) return null;
  const next = addDays(value, step);
  return next < min ? null : next;
}
