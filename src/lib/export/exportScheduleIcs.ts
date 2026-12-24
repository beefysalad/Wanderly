import type { Activity, Trip } from "@/src/shared/types";
import { getToken } from "@/src/lib/auth/get-token";
import { logger } from "@/src/lib/logger";
import { downloadBlob, safeFileName } from "./download";

interface Schedule {
  trip: Trip;
  activities: Activity[];
}

/**
 * Escape text for ICS format (escape commas, semicolons, newlines, backslashes)
 */
function escapeICSText(text: string): string {
  if (!text) return "";
  return text
    .replace(/\\/g, "\\\\") // Escape backslashes first
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "");
}

/**
 * Generate a unique UID for ICS events
 */
function generateEventUID(activityId: string, tripId: string): string {
  // Format: wanderly-{tripId}-{activityId}@wanderly.app
  return `wanderly-${tripId}-${activityId}@wanderly.app`;
}

/**
 * Format date and time for ICS format using floating time (YYYYMMDDTHHmmss)
 * Floating time means no timezone - calendar apps interpret it as local time
 * @param date - Date object (local time)
 * @param time - Optional time string in HH:mm format (local time)
 * @returns Formatted date string in ICS floating time format (no timezone)
 */
function formatICSDateTime(date: Date, time?: string): string {
  // Use local date components
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  if (!time) {
    // All-day event format: YYYYMMDD
    return `${year}${month}${day}`;
  }

  // For timed events, use floating time format (no timezone conversion)
  // This ensures times display as entered in the user's local timezone
  const [hours, minutes] = time.split(":").map(Number);
  const hoursStr = String(hours).padStart(2, "0");
  const minutesStr = String(minutes).padStart(2, "0");
  const secondsStr = "00";

  // Floating time format: YYYYMMDDTHHmmss (no Z suffix)
  return `${year}${month}${day}T${hoursStr}${minutesStr}${secondsStr}`;
}

/**
 * Format date for all-day events in ICS format (YYYYMMDD)
 * Uses local date components (not UTC) for all-day events
 */
function formatICSDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

/** Notes and transport details as escaped DESCRIPTION text; empty when there are none. */
function describeActivity(activity: Activity): string {
  const descriptionParts: string[] = [];
  if (activity.notes) {
    descriptionParts.push(escapeICSText(activity.notes));
  }
  // Add transportation details to description
  if (
    activity.transportationMode ||
    activity.pickupTime ||
    activity.pickupLocation ||
    activity.dropoffLocation
  ) {
    const transportDetails: string[] = [];
    if (activity.transportationMode) {
      transportDetails.push(
        `Transportation: ${
          activity.transportationMode.charAt(0).toUpperCase() +
          activity.transportationMode.slice(1)
        }`
      );
    }
    if (activity.pickupTime) {
      const timeLabel =
        activity.transportationMode === "plane"
          ? "Departure Time"
          : "Pickup Time";
      transportDetails.push(`${timeLabel}: ${activity.pickupTime}`);
    }
    if (activity.pickupLocation) {
      const locationLabel =
        activity.transportationMode === "plane"
          ? "Departure Airport"
          : "Pickup Location";
      transportDetails.push(`${locationLabel}: ${activity.pickupLocation}`);
    }
    if (activity.dropoffLocation) {
      const locationLabel =
        activity.transportationMode === "plane"
          ? "Arrival Airport"
          : "Dropoff Location";
      transportDetails.push(`${locationLabel}: ${activity.dropoffLocation}`);
    }
    if (transportDetails.length > 0) {
      descriptionParts.push(
        `Transportation Details: ${transportDetails.join(", ")}`
      );
    }
  }
  return descriptionParts.join("\\n\\n");
}

/** The schedule as the text of an .ics calendar file. */
export function buildScheduleIcs({ trip, activities }: Schedule): string {
  const lines: string[] = [];

  // Calendar header
  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//Wanderly//Travel Schedule//EN");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");

  // Add trip name as calendar name
  const calendarName = escapeICSText(trip.name);
  lines.push(`X-WR-CALNAME:${calendarName}`);

  // Current timestamp for DTSTAMP (use current time in UTC)
  const now = new Date();
  const dtstamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  // Add each activity as a VEVENT
  for (const activity of activities) {
    lines.push("BEGIN:VEVENT");

    // UID (unique identifier)
    const uid = generateEventUID(activity.id, trip.id);
    lines.push(`UID:${uid}`);

    // DTSTAMP (when the event was created/modified)
    lines.push(`DTSTAMP:${dtstamp}`);

    // Date handling
    const activityDate = new Date(activity.date);

    if (activity.startTime) {
      // Timed event
      const dtstart = formatICSDateTime(activityDate, activity.startTime);
      lines.push(`DTSTART:${dtstart}`);

      if (activity.endTime) {
        const dtend = formatICSDateTime(activityDate, activity.endTime);
        lines.push(`DTEND:${dtend}`);
      } else {
        // If no end time, default to 1 hour after start
        const [hours, minutes] = activity.startTime.split(":").map(Number);
        const endHours = (hours + 1) % 24;
        const endTimeStr = `${String(endHours).padStart(2, "0")}:${String(
          minutes
        ).padStart(2, "0")}`;
        const dtend = formatICSDateTime(activityDate, endTimeStr);
        lines.push(`DTEND:${dtend}`);
      }
    } else {
      // All-day event
      const dateStr = formatICSDate(activityDate);
      lines.push(`DTSTART;VALUE=DATE:${dateStr}`);
      lines.push(`DTEND;VALUE=DATE:${dateStr}`);
    }

    // SUMMARY (title)
    const summary = escapeICSText(activity.title);
    lines.push(`SUMMARY:${summary}`);

    const description = describeActivity(activity);
    if (description) {
      lines.push(`DESCRIPTION:${description}`);
    }

    // LOCATION (trip location if available)
    if (trip.location) {
      const location = escapeICSText(trip.location);
      lines.push(`LOCATION:${location}`);
    }

    // STATUS (CANCELLED if done, otherwise CONFIRMED)
    if (activity.done) {
      lines.push("STATUS:CANCELLED");
    } else {
      lines.push("STATUS:CONFIRMED");
    }

    // SEQUENCE (for versioning, start at 0)
    lines.push("SEQUENCE:0");

    lines.push("END:VEVENT");
  }

  // Calendar footer
  lines.push("END:VCALENDAR");

  // Join lines with CRLF (required by ICS format)
  return lines.join("\r\n");
}

const isMobileSafari = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) &&
  /Safari/.test(navigator.userAgent) &&
  !/Chrome|CriOS|FxiOS/.test(navigator.userAgent);

/** The calendar file as served by the API, with the headers mobile Safari needs. */
async function fetchScheduleIcs(tripId: string): Promise<Blob> {
  const token = await getToken();
  const response = await fetch(`/api/trips/${tripId}/export/ics`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Failed to export calendar file");
  return response.blob();
}

/** Exports the schedule as an .ics calendar file. */
export async function exportScheduleToICS({ trip, activities }: Schedule): Promise<void> {
  const fileName = `${safeFileName(trip.name)}_schedule.ics`;

  if (isMobileSafari()) {
    try {
      downloadBlob(await fetchScheduleIcs(trip.id), fileName);
      return;
    } catch (error) {
      logger.error("Calendar export through the API failed, building the file here instead", error);
    }
  }

  const ics = buildScheduleIcs({ trip, activities });
  downloadBlob(new Blob([ics], { type: "text/calendar;charset=utf-8" }), fileName);
}
