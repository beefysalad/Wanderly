"use client";

import { SoloPage } from "./components/shared/AppShell/SoloPage";
import { Btn, BtnLink } from "./components/shared/Kit/Button";
import { EmptyCard } from "./components/shared/Kit/EmptyCard";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SoloPage>
      <div className='body'>
        <EmptyCard
          scheme='red'
          title='Something went wrong'
          body={error.digest ? `Please try again. Error reference: ${error.digest}` : "Please try again."}
          role='alert'
        >
          <Btn onClick={reset}>Try again</Btn>
          <BtnLink href='/' tone='line'>
            Go home
          </BtnLink>
        </EmptyCard>
      </div>
    </SoloPage>
  );
}
