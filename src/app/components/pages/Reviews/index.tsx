import { PageHero } from "../../shared/Site/PageHero";
import { SitePage } from "../../shared/Site/SitePage";
import { ReviewsBoard } from "./ReviewsBoard";

const ReviewsComponent = () => {
  return (
    <SitePage>
      <PageHero
        tone='k-navy'
        art='birds'
        title='What early groups say.'
        lead="Unedited, including the bits about what's still missing. If you've used it for a trip, leave one below."
      />
      <ReviewsBoard />
    </SitePage>
  );
};

export default ReviewsComponent;
