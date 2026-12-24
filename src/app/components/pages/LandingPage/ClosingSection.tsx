import { SeaScene } from "../../shared/Site/art/SeaScene";
import { SiteLink } from "../../shared/Site/SiteLink";
import { stagger } from "../../shared/Site/stagger";

export function ClosingSection() {
  return (
    <section id='go'>
      <SeaScene id='dusk' time='dusk' />
      <div className='wrap txt'>
        <h2 data-in='scale'>Someone has to plan it.</h2>
        <p className='lead' data-in='blur' style={stagger(1)}>
          Might as well be easy. Your first trip takes about two minutes, and there&apos;s no card and no trial timer.
        </p>
        <div className='row' data-in='up' style={stagger(2)}>
          <SiteLink className='btn sun' href='/register'>
            Start free
          </SiteLink>
          <SiteLink className='btn line' href='/guest/join'>
            Join with a code
          </SiteLink>
        </div>
      </div>
    </section>
  );
}
