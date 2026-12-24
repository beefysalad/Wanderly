import { SiteLink } from "../../shared/Site/SiteLink";
import { MaskTitle } from "../../shared/Site/text";
import { TicketCode } from "./TicketCode";

export function CodeSection() {
  return (
    <section id='code'>
      <div className='wrap'>
        <div className='top'>
          <MaskTitle>Six characters and they&apos;re in.</MaskTitle>
          <p className='lead' data-in='blur'>
            No account, no app, no reminder emails. Friends with the code can see the whole trip. Only members can
            change it.
          </p>
        </div>
        <div className='ticket' id='ticket'>
          <div>
            <h3>Siargao with the usual five</h3>
            <TicketCode />
          </div>
          <div className='stub'>
            <div>
              <h3>Admit one group</h3>
              <p>Four days, five friends, one plan.</p>
            </div>
            <SiteLink className='btn navy' href='/register'>
              Make your own
            </SiteLink>
          </div>
        </div>
      </div>
    </section>
  );
}
