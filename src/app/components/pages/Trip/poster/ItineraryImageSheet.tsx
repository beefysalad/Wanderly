import { Download, Share } from "lucide-react";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { Btn } from "../../../shared/Kit/Button";
import type { ItineraryImage } from "./useItineraryImage";

/** The finished itinerary image on a phone, ready to share. */
export function ItineraryImageSheet({ image }: { image: ItineraryImage }) {
  const { open, images, canShare, send, close } = image;
  return (
    <BottomSheet open={open} onClose={close} label='Itinerary image'>
      <h2>Your itinerary</h2>
      <div className='posters' aria-busy={images.length === 0}>
        {images.map(({ url }, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={url} src={url} alt={`Itinerary, image ${index + 1} of ${images.length}`} />
        ))}
        {images.length === 0 ? <p className='mute'>Drawing your plans…</p> : null}
      </div>
      <div className='row end'>
        <Btn icon={canShare ? Share : Download} disabled={images.length === 0} onClick={send}>
          {canShare || images.length === 0 ? "Share" : "Download"}
        </Btn>
      </div>
    </BottomSheet>
  );
}
