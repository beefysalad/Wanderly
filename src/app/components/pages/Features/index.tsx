import { CodeLine } from "../../shared/Site/CodeLine";
import { PageEnd } from "../../shared/Site/PageEnd";
import { PageHero } from "../../shared/Site/PageHero";
import { SiteLink } from "../../shared/Site/SiteLink";
import { SitePage } from "../../shared/Site/SitePage";
import { FeatureBand } from "./FeatureBand";
import { TripCalendar } from "./TripCalendar";
import { TripTab } from "./TripTab";

const FeaturesComponent = () => {
  return (
    <SitePage>
      <PageHero
        tone='k-orange'
        art='palms'
        title='Three things, done properly.'
        lead='A shared schedule, a running tab, and a code that lets anyone in. Everything else Wanderly does is in service of those three.'
      />
      <FeatureBand
        tone='k-navy'
        title="Everybody's looking at the same day."
        body="Calendar view for the shape of the trip, schedule view for the hour-by-hour. Tick things off as they happen, and export the lot so it's on everyone's phone."
        points={[
          "Drag to reorder a day in seconds",
          "Pickup and drop-off points on each activity",
          "Export as .ics or a shareable PNG",
        ]}
      >
        <TripCalendar />
      </FeatureBand>
      <FeatureBand
        tone='k-amber'
        title='Nobody has to be the spreadsheet guy.'
        body="Log an expense, pick who it's split between, and Wanderly keeps the running balance. Attach your GCash or Maya QR so people can pay you back without asking twice."
        points={[
          "Categories: stay, food, transport, activities",
          "Mark payments received, with a full log",
          "Cash, bank, Maya or GCash QR",
        ]}
      >
        <TripTab />
      </FeatureBand>
      <FeatureBand
        tone='k-blue'
        title='Your friend who never signs up? Still covered.'
        body='Send the code and they get a read-only view of the trip: schedule, activities and what they owe, with no account and no nagging.'
        points={[
          "Read-only guest mode via group code",
          "Live updates, no refresh ritual",
          "Private by default, no emails on show",
        ]}
      >
        <div className='mock'>
          <h3>Group code</h3>
          <CodeLine />
          <SiteLink className='btn sun' href='/#code'>
            Try the code
          </SiteLink>
        </div>
      </FeatureBand>
      <PageEnd
        title='Ready when your group is.'
        lead='Two minutes to your first trip. No card, no trial timer.'
        primary={{ href: "/register", label: "Start free" }}
        secondary={{ href: "/how-it-works", label: "See how it works" }}
      />
    </SitePage>
  );
};

export default FeaturesComponent;
