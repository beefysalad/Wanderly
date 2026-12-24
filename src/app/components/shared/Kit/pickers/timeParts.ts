export type Period = "AM" | "PM";

export interface TimeParts {
  /** 1 to 12. */
  hour: number;
  minute: number;
  period: Period;
}

/** "14:05" as 2, 5 and PM; null when it is empty or isn't a time. */
export function splitTime(value: string): TimeParts | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  return { hour: hours % 12 || 12, minute: Number(match[2]), period: hours >= 12 ? "PM" : "AM" };
}

/** Back to the 24-hour "14:05" that is saved. */
export function joinTime({ hour, minute, period }: TimeParts): string {
  const hours = (hour % 12) + (period === "PM" ? 12 : 0);
  return `${String(hours).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Changes one part. Starting from nothing, an hour from 6 to 11 is taken as morning and the rest as afternoon. */
export function withTimePart(value: string, part: Partial<TimeParts>): string {
  const now = splitTime(value);
  if (now) return joinTime({ ...now, ...part });
  const hour = part.hour ?? 9;
  return joinTime({ hour, minute: 0, period: hour >= 6 && hour <= 11 ? "AM" : "PM", ...part });
}

/** Moves a time by some minutes, wrapping around midnight. */
export function stepTime(value: string, minutes: number): string {
  const now = splitTime(value);
  if (!now) return value;
  const [hours, mins] = joinTime(now).split(":").map(Number);
  const total = (hours * 60 + mins + minutes + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
