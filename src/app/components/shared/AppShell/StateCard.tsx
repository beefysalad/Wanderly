import type { Back } from "../Kit/TopBar";
import { StateMessage, type StateMessageProps } from "../StateMessage";
import { AppShell } from "./AppShell";

/** A `StateMessage` ("not found", "couldn't load", ...) as a whole signed-in page. */
export function StateCard({ back, ...message }: StateMessageProps & { back: Back }) {
  return (
    <AppShell back={back}>
      <StateMessage {...message} />
    </AppShell>
  );
}
