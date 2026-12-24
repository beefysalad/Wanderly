import type { Activity, Trip } from "@/src/shared/types";
import { downloadBlob, safeFileName } from "./download";
import { drawActivitiesList, getActivitiesListHeight } from "./drawActivities";
import { drawFooter, drawHeader, drawTripInfo, getTripInfoHeight } from "./drawTrip";
import { PNG_FOOTER_HEIGHT, PNG_HEADER_HEIGHT, PNG_PADDING, PNG_WIDTH } from "./pngLayout";
import { groupActivitiesByDate, toLocalDateKey } from "./scheduleDays";

/**
 * Exports schedule as PNG image with Wanderly branding
 */
export async function exportScheduleToPNG({
  trip,
  activities,
}: { trip: Trip; activities: Activity[] }): Promise<void> {
  const activitiesByDate = groupActivitiesByDate(activities);
  const height = calculateCanvasHeight(trip, activitiesByDate);
  const dpr =
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, 2)
      : 1;

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(PNG_WIDTH * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${PNG_WIDTH}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Failed to create canvas context");
  }

  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, PNG_WIDTH, height);

  let currentY = PNG_PADDING;
  currentY = drawHeader(ctx, currentY);
  currentY = drawTripInfo(ctx, currentY, trip);
  currentY = drawActivitiesList(ctx, currentY, activitiesByDate);

  const footerY = Math.max(currentY + 24, height - PNG_FOOTER_HEIGHT);
  drawFooter(ctx, footerY, trip, activities.length);

  const blob = await canvasToBlob(canvas);
  const fileDate = toLocalDateKey(new Date());
  const safeTripName = safeFileName(trip.name);
  downloadBlob(blob, `${safeTripName}_itinerary_${fileDate}.png`);
}

function calculateCanvasHeight(
  trip: Trip,
  activitiesByDate: Record<string, Activity[]>
): number {
  const canvas = document.createElement("canvas");
  canvas.width = PNG_WIDTH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return 1400;
  }

  let y = PNG_PADDING;
  y += PNG_HEADER_HEIGHT + 20;
  y += getTripInfoHeight(ctx, trip);
  y += 18;
  y += getActivitiesListHeight(ctx, activitiesByDate);
  y += 24 + PNG_FOOTER_HEIGHT + PNG_PADDING;

  return Math.max(1280, Math.ceil(y));
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to create image blob"));
          return;
        }
        resolve(blob);
      },
      "image/png",
      1
    );
  });
}
