import { cn } from "@/src/lib/utils";
import { SeaScene } from "../../shared/Site/art/SeaScene";
import { PageEnd } from "../../shared/Site/PageEnd";
import { PageHero } from "../../shared/Site/PageHero";
import { SitePage } from "../../shared/Site/SitePage";
import { stagger } from "../../shared/Site/stagger";
import { MaskTitle } from "../../shared/Site/text";

const HELPS = [
  {
    title: "Schedule",
    body: "One timeline everyone can see, so changes land before someone books the wrong boat.",
    tone: "k-amber",
  },
  {
    title: "Split",
    body: "Who paid, who owes, what's settled, without chasing screenshots through a chat thread.",
    tone: "k-blue",
  },
  {
    title: "Share",
    body: "Anyone can update the plan, so the trip stops depending on one exhausted organiser.",
    tone: "k-paper",
  },
];

const AboutComponent = () => {
  return (
    <SitePage>
      <PageHero
        tone='k-dawn'
        art='dawn'
        size='full'
        title='Built to make group trips actually enjoyable.'
        lead='Wanderly replaces scattered chats, stale spreadsheets and payment confusion with one clear place to plan, decide and travel together.'
      />
      <section className='sec2'>
        <div className='wrap'>
          <MaskTitle>One itinerary. One ledger. One place.</MaskTitle>
          <p className='lead gap' data-in='up'>
            Group plans scatter fast: details disappear, two people book the same thing, and the money turns into
            guesswork. Here everyone in the group sees the same plan and can add to it.
          </p>
        </div>
      </section>
      <section className='sec2'>
        <div className='wrap'>
          <MaskTitle>What Wanderly helps you do</MaskTitle>
          {HELPS.map((help, index) => (
            <article key={help.title} className={cn("help", help.tone)} style={stagger(index)}>
              <h3>{help.title}</h3>
              <p>{help.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className='band'>
        <SeaScene time='sunset' parallax={1} />
        <div className='shade' />
        <div className='wrap txt'>
          <MaskTitle>Built with a strict no-bloat rule.</MaskTitle>
          <p className='lead' data-in='blur'>
            Trip planning tools usually feel overloaded or generic. The direction here is simple: solve planning and
            money cleanly, then get out of your way. It&apos;s in beta, and free while early users help shape it.
          </p>
        </div>
      </section>
      <PageEnd
        title='Plan less. Travel more.'
        lead="Free while it's in beta. No card, no trial timer."
        primary={{ href: "/register", label: "Start free" }}
        secondary={{ href: "/faq", label: "Read the FAQ" }}
      />
    </SitePage>
  );
};

export default AboutComponent;
