import type { Activity } from "@/src/shared/types";
import { formatTime12Hour } from "@/src/lib/utils/time";
import { drawWrappedText, getWrappedTextHeight } from "./canvasText";
import { CARD_WIDTH, PNG_PADDING, PNG_WIDTH } from "./pngLayout";
import { parseDateKey } from "./scheduleDays";

const MAX_TITLE_LINES = 3;
const MAX_NOTES_LINES = 3;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDateFull(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getActivityCardHeight(
  ctx: CanvasRenderingContext2D,
  activity: Activity,
  maxTextWidth: number
): number {
  const titleHeight = getWrappedTextHeight(
    ctx,
    activity.title || "Untitled activity",
    activity.done ? "italic 700 24px Arial" : "700 24px Arial",
    maxTextWidth,
    30,
    MAX_TITLE_LINES
  );
  let detailHeight = 16;
  if (activity.startTime) detailHeight += 22;
  if (activity.transportationMode || activity.pickupTime) {
    detailHeight += getWrappedTextHeight(
      ctx,
      `${activity.transportationMode || "Transport"} ${activity.pickupTime || ""}`,
      "500 15px Arial",
      maxTextWidth,
      19,
      2
    );
    detailHeight += 4;
  }
  if (activity.notes) {
    detailHeight += getWrappedTextHeight(
      ctx,
      activity.notes,
      "400 15px Arial",
      maxTextWidth,
      20,
      MAX_NOTES_LINES
    );
    detailHeight += 2;
  }

  const total = 30 + titleHeight + 8 + detailHeight + 18;
  return Math.max(86, Math.ceil(total));
}

/** Draws one activity and returns the height it took. */
function drawActivityCard(ctx: CanvasRenderingContext2D, y: number, activity: Activity): number {
  const textX = PNG_PADDING + 42;
  const maxTextWidth = CARD_WIDTH - 62;
  const activityHeight = getActivityCardHeight(ctx, activity, maxTextWidth);

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.fillRect(PNG_PADDING, y, CARD_WIDTH, activityHeight);
  ctx.strokeRect(PNG_PADDING, y, CARD_WIDTH, activityHeight);

  const checkX = PNG_PADDING + 19;
  const checkY = y + 20;
  if (activity.done) {
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(checkX, checkY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("✓", checkX, checkY + 4.3);
  } else {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(checkX, checkY, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  const titleFont = activity.done ? "italic 700 24px Arial" : "700 24px Arial";
  const titleBottomY = drawWrappedText(
    ctx,
    activity.title || "Untitled activity",
    textX,
    y + 30,
    {
      font: titleFont,
      maxWidth: maxTextWidth,
      lineHeight: 30,
      maxLines: MAX_TITLE_LINES,
      color: activity.done ? "#94a3b8" : "#0f172a",
    }
  );

  let detailY = titleBottomY + 8;
  if (activity.startTime) {
    const timeText = activity.endTime
      ? `${formatTime12Hour(activity.startTime)} - ${formatTime12Hour(
          activity.endTime
        )}`
      : formatTime12Hour(activity.startTime);
    ctx.fillStyle = "#475569";
    ctx.font = "600 16px Arial";
    ctx.fillText(`Time: ${timeText}`, textX, detailY);
    detailY += 22;
  }

  if (activity.transportationMode || activity.pickupTime) {
    const mode = activity.transportationMode
      ? capitalize(activity.transportationMode)
      : "Transport";
    const pickupSuffix = activity.pickupTime
      ? ` at ${formatTime12Hour(activity.pickupTime)}`
      : "";
    const transportText = `${mode}${pickupSuffix}`;
    ctx.fillStyle = "#64748b";
    ctx.font = "500 15px Arial";
    const nextY = drawWrappedText(ctx, transportText, textX, detailY, {
      font: "500 15px Arial",
      maxWidth: maxTextWidth,
      lineHeight: 19,
      maxLines: 2,
      color: "#64748b",
    });
    detailY = nextY + 4;
  }

  if (activity.notes) {
    const notesY = drawWrappedText(ctx, activity.notes, textX, detailY, {
      font: "400 15px Arial",
      maxWidth: maxTextWidth,
      lineHeight: 20,
      maxLines: MAX_NOTES_LINES,
      color: "#64748b",
    });
    detailY = notesY + 2;
  }

  if (activity.done) {
    ctx.fillStyle = "#059669";
    ctx.font = "700 13px Arial";
    ctx.fillText("COMPLETED", PNG_PADDING + CARD_WIDTH - 116, y + 23);
  }

  return activityHeight;
}

export function drawActivitiesList(
  ctx: CanvasRenderingContext2D,
  y: number,
  activitiesByDate: Record<string, Activity[]>
): number {
  let currentY = y;
  const sortedDates = Object.keys(activitiesByDate).sort();

  if (sortedDates.length === 0) {
    ctx.fillStyle = "#64748b";
    ctx.font = "600 22px Arial";
    ctx.textAlign = "center";
    ctx.fillText("No activities planned yet", PNG_WIDTH / 2, currentY + 48);
    return currentY + 76;
  }

  for (const dateStr of sortedDates) {
    const date = parseDateKey(dateStr);
    const dayActivities = activitiesByDate[dateStr];
    const dateHeaderX = PNG_PADDING;
    const dateHeaderWidth = CARD_WIDTH;

    ctx.fillStyle = "#eef2ff";
    ctx.fillRect(dateHeaderX, currentY, dateHeaderWidth, 42);

    ctx.fillStyle = "#1e293b";
    ctx.font = "700 21px Arial";
    ctx.textAlign = "left";
    ctx.fillText(formatDateFull(date), dateHeaderX + 12, currentY + 28);

    currentY += 52;

    for (const activity of dayActivities) {
      currentY += drawActivityCard(ctx, currentY, activity) + 8;
    }

    currentY += 12;
  }

  return currentY;
}

export function getActivitiesListHeight(
  ctx: CanvasRenderingContext2D,
  activitiesByDate: Record<string, Activity[]>
): number {
  const sortedDates = Object.keys(activitiesByDate).sort();
  if (sortedDates.length === 0) {
    return 76;
  }

  let total = 0;
  const maxTextWidth = CARD_WIDTH - 62;

  for (const dateKey of sortedDates) {
    total += 52;
    for (const activity of activitiesByDate[dateKey]) {
      total += getActivityCardHeight(ctx, activity, maxTextWidth) + 8;
    }
    total += 12;
  }
  return total;
}
