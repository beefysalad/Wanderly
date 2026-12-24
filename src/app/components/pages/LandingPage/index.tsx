import { SitePage } from "../../shared/Site/SitePage";
import { ClosingSection } from "./ClosingSection";
import { CodeSection } from "./CodeSection";
import { CostsSection } from "./CostsSection";
import { DaysSection } from "./DaysSection";
import { Hero } from "./Hero";
import { LandingMotion } from "./LandingMotion";
import { ProblemSection } from "./ProblemSection";
import { PromiseSection } from "./PromiseSection";

const LandingPage = () => {
  return (
    <SitePage>
      <Hero />
      <ProblemSection />
      <DaysSection />
      <CostsSection />
      <CodeSection />
      <PromiseSection />
      <ClosingSection />
      <LandingMotion />
    </SitePage>
  );
};

export default LandingPage;
