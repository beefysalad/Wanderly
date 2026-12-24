import Link from "next/link";
import { PromiseMeter } from "./PromiseMeter";

/** The sun grows to fill the screen, with the native app promise written on it. */
export function PromiseSection() {
  return (
    <section id='promise'>
      <div className='stage'>
        <div className='disc' id='disc' />
        <div className='wrap in' id='pin'>
          <h2>There&apos;s no app yet. There&apos;s a promise.</h2>
          <div>
            <div className='big' data-count='1000'>
              1,000
            </div>
            <p>
              <b>active travelers</b> is when I drop everything and build iOS and Android.
            </p>
            <PromiseMeter goal={1000} />
            <p>
              I&apos;m one person. Until then,{" "}
              <Link href='/how-to#save-to-home-screen'>add Wanderly to your home screen</Link> and it behaves like an
              app.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
