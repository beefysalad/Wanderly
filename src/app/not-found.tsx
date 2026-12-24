import { SoloPage } from "./components/shared/AppShell/SoloPage";
import { BtnLink } from "./components/shared/Kit/Button";
import { EmptyCard } from "./components/shared/Kit/EmptyCard";

export default function NotFound() {
  return (
    <SoloPage>
      <div className='body'>
        <EmptyCard scheme='green' title="We can't find this page" body='The link may be old, or the page has moved.'>
          <BtnLink href='/'>Go home</BtnLink>
        </EmptyCard>
      </div>
    </SoloPage>
  );
}
