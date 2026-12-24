import { PageEnd } from "../../shared/Site/PageEnd";
import { PageHero } from "../../shared/Site/PageHero";
import { SitePage } from "../../shared/Site/SitePage";
import { GuidePicker } from "./GuidePicker";

const HowToComponent = () => {
  return (
    <SitePage>
      <PageHero
        tone='k-paper'
        art='sun'
        size='short'
        title='Every screen, walked through once.'
        lead='Seven short guides. Pick one and follow the steps.'
      />
      <GuidePicker />
      <PageEnd
        title="That's the whole manual."
        lead='Anything else, the FAQ probably covers it.'
        primary={{ href: "/register", label: "Start free" }}
        secondary={{ href: "/faq", label: "Read the FAQ" }}
      />
    </SitePage>
  );
};

export default HowToComponent;
