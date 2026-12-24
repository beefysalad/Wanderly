import { CodeLine } from "../../shared/Site/CodeLine";
import { PageEnd } from "../../shared/Site/PageEnd";
import { PageHero } from "../../shared/Site/PageHero";
import { SitePage } from "../../shared/Site/SitePage";
import { DayPlanDemo } from "./DayPlanDemo";
import { RouteLine } from "./RouteLine";
import { SettleDemo } from "./SettleDemo";

const HowItWorksComponent = () => {
  return (
    <SitePage>
      <PageHero
        tone='k-blue'
        art='sail'
        title='From "we should go somewhere" to a real plan.'
        lead="Three steps. The longest one takes about two minutes, and it's the one where you argue about dates."
      />
      <section className='sec2'>
        <div className='wrap route' id='route'>
          <RouteLine />
          <article className='step k-amber' data-in='tilt'>
            <div>
              <h2>Make the group</h2>
              <p>
                Name the trip, set the dates, done. You get a six-character code, and that code is the entire invite
                system. No seat licences, no &quot;add member&quot; dropdown.
              </p>
            </div>
            <div className='mock'>
              <h3>Siargao, finally</h3>
              <CodeLine />
            </div>
          </article>
          <article className='step k-paper' data-in='tilt'>
            <div>
              <h2>Drop the plan in</h2>
              <p>
                Days, times, pickups, that one restaurant someone insisted on. Reorder when the plan changes, and it
                will change, probably at 11pm the night before.
              </p>
            </div>
            <DayPlanDemo />
          </article>
          <article className='step k-orange' data-in='tilt'>
            <div>
              <h2>Settle up, stay friends</h2>
              <p>
                Log what you paid, pick who it&apos;s split between, mark it received. Nobody has to send the
                &quot;hey, so about the van&quot; message.
              </p>
            </div>
            <SettleDemo />
          </article>
        </div>
      </section>
      <PageEnd
        title="That's the whole thing."
        lead='Make a group, drop in the plan, split the tab. Start with the first one.'
        primary={{ href: "/register", label: "Start free" }}
        secondary={{ href: "/features", label: "See the features" }}
      />
    </SitePage>
  );
};

export default HowItWorksComponent;
