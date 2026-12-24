import { SeaScene } from "../../shared/Site/art/SeaScene";
import { SiteLink } from "../../shared/Site/SiteLink";
import { RisingTitle } from "../../shared/Site/text";

/** Opens on a moonlit bay that zooms out, as you scroll, into the screen of a phone. */
export function Hero() {
  return (
    <section id='top'>
      <div className='stage'>
        <SeaScene id='scene' time='moonlight' />
        <div className='phone' id='phone'>
          <h3>
            Siargao,
            <br />
            day two
          </h3>
          <div className='item'>
            <b>6:30 AM</b>Pickup at the hostel
          </div>
          <div className='item'>
            <b>9:00 AM</b>Boat to Naked Island
          </div>
          <div className='item'>
            <b>12:30 PM</b>Lunch at Guyam
          </div>
        </div>
        <div className='side l'>
          <h2>The whole trip fits in here.</h2>
        </div>
        <div className='side r'>
          <p className='lead'>Every plan, every peso and everyone who&apos;s coming, on the phone they already have open.</p>
        </div>
        <div className='shade' id='hshade' />
        <div className='hero' id='hero'>
          <div className='wrap'>
            <RisingTitle>{"Everyone's in. Nobody knows the plan."}</RisingTitle>
            <div className='foot'>
              <p className='lead'>
                One shared schedule, one running tab, one six-character code. Your group chat can go back to being a
                group chat.
              </p>
              <div className='row'>
                <SiteLink className='btn sun' href='/register'>
                  Start free
                </SiteLink>
                <SiteLink className='btn line' href='/#code'>
                  Got a code? Peek in
                </SiteLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
