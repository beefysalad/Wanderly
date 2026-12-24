"use client";

import { useEffect, useRef } from "react";
import type { User } from "@/src/shared/types";
import { cn } from "@/src/lib/utils";
import { Btn } from "../../../shared/Kit/Button";
import { WipeScene } from "../../../shared/Kit/WipeScene";
import { ActionStep } from "./components/ActionStep";
import { Choices } from "./components/Choices";
import { IdentityStep } from "./components/IdentityStep";
import { StepHeading } from "./components/StepHeading";
import { TutorialStep } from "./components/TutorialStep";
import { WizardTop } from "./components/WizardTop";
import { CREWS, VIBES } from "./onboardingOptions";
import { continueLabel, isTallStep, stepScheme } from "./onboardingSteps";
import { useOnboardingWizard } from "./useOnboardingWizard";

interface OnboardingWizardProps {
  user: User;
  onComplete: () => void;
}

/** The first visit: six short steps, each with its own landscape. Takes over the whole screen. */
export default function OnboardingWizard({ user, onComplete }: OnboardingWizardProps) {
  const wizard = useOnboardingWizard(user, onComplete);
  const { step, isSubmitting } = wizard;
  const label = continueLabel(step);
  const body = useRef<HTMLDivElement>(null);
  const shown = useRef(step);

  // A new step starts at the top, and screen readers hear its heading.
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo({ top: 0 });
    body.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [step]);

  return (
    <div className={cn("onb", isTallStep(step) && "t")}>
      <WipeScene scheme={stepScheme(step)} />
      <div className='shade' />
      <WizardTop step={step} disabled={isSubmitting} onSkip={() => void wizard.handleCompleteOnboarding()} />
      <div ref={body} key={step} className={cn("obb", wizard.goingBack ? "goL" : "goR")}>
        {step === "WELCOME" ? (
          <StepHeading
            title='Welcome to Wanderly'
            lead="Four quick things and you're in. It takes about a minute, and you can change all of it later."
          />
        ) : null}
        {step === "IDENTITY" ? <IdentityStep wizard={wizard} colorKey={user.email} /> : null}
        {step === "DNA" ? (
          <>
            <StepHeading title='How do you travel?' lead='Pick as many as you like.' />
            <Choices options={VIBES} isPicked={(id) => wizard.selectedVibes.includes(id)} onPick={wizard.toggleVibe} />
          </>
        ) : null}
        {step === "CREW" ? (
          <>
            <StepHeading title='Who comes along?' lead='Pick the usual crew.' />
            <Choices options={CREWS} isPicked={(id) => wizard.selectedCrew === id} onPick={wizard.setSelectedCrew} />
          </>
        ) : null}
        {step === "TUTORIAL" ? <TutorialStep /> : null}
        {step === "ACTION" ? <ActionStep disabled={isSubmitting} onChoose={wizard.handleCompleteOnboarding} /> : null}
      </div>
      <div className='obf'>
        {step === "WELCOME" ? (
          <span />
        ) : (
          <Btn tone='line' disabled={isSubmitting} onClick={wizard.goBack}>
            Back
          </Btn>
        )}
        {label ? (
          <Btn disabled={!wizard.continueEnabled} onClick={wizard.proceed}>
            {isSubmitting ? "Saving…" : label}
          </Btn>
        ) : (
          <Btn tone='line' disabled={isSubmitting} onClick={() => void wizard.handleCompleteOnboarding()}>
            Go to home
          </Btn>
        )}
      </div>
    </div>
  );
}
