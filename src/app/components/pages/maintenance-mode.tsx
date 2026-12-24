import { CONTACT_EMAIL } from "@/src/lib/app-info";
import { SoloPage } from "../shared/AppShell/SoloPage";
import { EmptyCard } from "../shared/Kit/EmptyCard";

/** Shown instead of every page but admin while maintenance mode is on. */
export function MaintenanceMode({ estimate }: { estimate?: string }) {
  return (
    <SoloPage>
      <div className='body'>
        <EmptyCard
          scheme='purple'
          title='Back in a bit'
          body="I'm polishing a few things. Your trips are safe and will be here when it's done."
        />
        <p className='mute tally'>
          {estimate ? `Estimated time: ${estimate}. ` : ""}
          Need something now? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </SoloPage>
  );
}
