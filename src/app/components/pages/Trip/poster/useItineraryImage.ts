import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { downloadBlob } from "@/src/lib/export/download";
import { logger } from "@/src/lib/logger";
import type { Group, Trip } from "@/src/shared/types";
import { hasDates } from "../../../shared/tripDates";

export interface PosterImage {
  file: File;
  url: string;
}

const saveAll = (files: File[]) => files.forEach((file) => downloadBlob(file, file.name));

/**
 * Saves the itinerary as an image. Laptops download it straight away. Phones show it first, because they only
 * open their share menu right after a tap, and drawing can take longer than that.
 */
export function useItineraryImage(trip: Trip | null, group: Group | null) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState<PosterImage[]>([]);
  // Goes up with each request and each close, so a drawing that finishes late is dropped.
  const request = useRef(0);

  useEffect(() => () => images.forEach(({ url }) => URL.revokeObjectURL(url)), [images]);

  const files = images.map(({ file }) => file);
  const canShare = files.length > 0 && !!navigator.canShare?.({ files });

  const close = () => {
    request.current++;
    setOpen(false);
    setBusy(false);
  };

  const make = async () => {
    if (!trip || !hasDates(trip) || !group || busy) return;
    const current = ++request.current;
    const preview = window.matchMedia("(pointer: coarse)").matches;
    setBusy(true);
    setImages([]);
    setOpen(preview);
    try {
      // Only needed on click, so it stays out of the trip page's bundle.
      const { makePoster } = await import("./makePoster");
      const made = await makePoster(trip, group);
      if (current !== request.current) return;
      if (preview) setImages(made.map((file) => ({ file, url: URL.createObjectURL(file) })));
      else saveAll(made);
    } catch (error) {
      logger.error("Failed to make the itinerary image", error);
      if (current !== request.current) return;
      setOpen(false);
      toast.error("Couldn't make the image. Please try again.");
    } finally {
      if (current === request.current) setBusy(false);
    }
  };

  const send = async () => {
    if (!canShare) {
      saveAll(files);
      return;
    }
    try {
      await navigator.share({ files });
    } catch (error) {
      // Closing the share menu lands here too, and needs no message.
      if (error instanceof DOMException && error.name === "AbortError") return;
      logger.warn("Failed to share the itinerary image", { error });
      saveAll(files);
    }
  };

  return { open, busy, images, canShare, make, send, close };
}

export type ItineraryImage = ReturnType<typeof useItineraryImage>;
