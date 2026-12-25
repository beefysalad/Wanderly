import { Download, Share } from "lucide-react";
import { BottomSheet } from "../../../shared/Kit/BottomSheet";
import { Btn } from "../../../shared/Kit/Button";
import type { RecapImage } from "./useRecapImage";

/** The recap image, with the choice to leave the money out before it goes anywhere. */
export function RecapSheet({ image, hasMoney }: { image: RecapImage; hasMoney: boolean }) {
  const { open, showMoney, url, canShare, toggleMoney, send, close } = image;

  return (
    <BottomSheet open={open} onClose={close} label='Share the recap'>
      <h2>Share the recap</h2>
      <div className='recapview' aria-busy={!url}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt='The recap as an image' />
        ) : (
          <p className='mute'>Drawing your recap…</p>
        )}
      </div>
      {hasMoney ? (
        <div className='opt'>
          <span id='recap-money'>
            Show money
            <small>What was spent, and the average each</small>
          </span>
          <button
            type='button'
            role='switch'
            className='sw'
            aria-checked={showMoney}
            aria-labelledby='recap-money'
            onClick={toggleMoney}
          >
            <i />
          </button>
        </div>
      ) : null}
      <div className='row end'>
        <Btn icon={canShare || !url ? Share : Download} disabled={!url} onClick={send}>
          {canShare || !url ? "Share" : "Download"}
        </Btn>
      </div>
    </BottomSheet>
  );
}
