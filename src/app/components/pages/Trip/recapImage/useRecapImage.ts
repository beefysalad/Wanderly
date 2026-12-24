import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { logger } from "@/src/lib/logger";
import type { Group } from "@/src/shared/types";
import type { Dated } from "../../../shared/tripDates";
import { canShareFiles, shareFiles } from "../image/share";
import type { RecapStats } from "../overview/recapStats";

/** The recap as an image, drawn when its sheet opens and again when the money is switched on or off. */
export function useRecapImage(trip: Dated, group: Group, stats: RecapStats) {
  const [open, setOpen] = useState(false);
  const [showMoney, setShowMoney] = useState(true);
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  // Goes up with each drawing and each close, so one that finishes late never replaces a newer one.
  const request = useRef(0);

  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image.url);
    },
    [image],
  );
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );

  const close = () => {
    request.current++;
    setOpen(false);
  };

  const draw = async (withMoney: boolean) => {
    const current = ++request.current;
    setShowMoney(withMoney);
    setImage(null);
    setOpen(true);
    try {
      // Only needed on a tap, so it stays out of the trip page's bundle.
      const { makeRecap } = await import("./makeRecap");
      const file = await makeRecap(trip, group, stats, withMoney);
      if (current === request.current) setImage({ file, url: URL.createObjectURL(file) });
    } catch (error) {
      logger.error("Failed to make the recap image", error);
      if (current !== request.current) return;
      setOpen(false);
      toast.error("Couldn't make the image. Please try again.");
    }
  };

  return {
    open,
    showMoney,
    url: image?.url,
    canShare: !!image && canShareFiles([image.file]),
    show: () => draw(showMoney),
    toggleMoney: () => draw(!showMoney),
    send: () => (image ? shareFiles([image.file]) : undefined),
    close,
  };
}

export type RecapImage = ReturnType<typeof useRecapImage>;
