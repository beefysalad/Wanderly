import type { Activity } from "@/src/shared/types";

export function parseDateInput(dateInput: string | Date): Date {
  const date = new Date(dateInput);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function toLocalDateKey(dateInput: string | Date): string {
  const date = parseDateInput(dateInput);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function timeToMinutes(time?: string): number {
  if (!time) return Number.MAX_SAFE_INTEGER;
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return Number.MAX_SAFE_INTEGER;
  }
  return hours * 60 + minutes;
}

/** Activities keyed by local day, each day in start-time order (untimed ones last). */
export function groupActivitiesByDate(
  activities: Activity[]
): Record<string, Activity[]> {
  const grouped: Record<string, Activity[]> = {};

  for (const activity of activities) {
    const dateKey = toLocalDateKey(activity.date);
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(activity);
  }

  for (const dateKey in grouped) {
    grouped[dateKey].sort((a, b) => {
      const timeA = timeToMinutes(a.startTime);
      const timeB = timeToMinutes(b.startTime);
      if (timeA !== timeB) return timeA - timeB;
      return (a.title || "").localeCompare(b.title || "");
    });
  }

  return grouped;
}
