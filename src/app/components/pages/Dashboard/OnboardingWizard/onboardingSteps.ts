import type { Step } from "./onboardingOptions";

export const STEP_ORDER: Step[] = ["WELCOME", "IDENTITY", "DNA", "CREW", "TUTORIAL", "ACTION"];

/** Each step's landscape and the label of its main button. The last step has its own choices instead. */
const STEPS: Record<Step, { scheme: string; continueLabel: string | null }> = {
  WELCOME: { scheme: "cyan", continueLabel: "Begin" },
  IDENTITY: { scheme: "blue", continueLabel: "Continue" },
  DNA: { scheme: "green", continueLabel: "Continue" },
  CREW: { scheme: "amber", continueLabel: "Continue" },
  TUTORIAL: { scheme: "pink", continueLabel: "Got it" },
  ACTION: { scheme: "purple", continueLabel: null },
};

/** 1-based position, for the progress bar. */
export const stepNumber = (step: Step) => STEP_ORDER.indexOf(step) + 1;

export const previousStep = (step: Step): Step | null => STEP_ORDER[STEP_ORDER.indexOf(step) - 1] ?? null;

export const nextStep = (step: Step): Step | null => STEP_ORDER[STEP_ORDER.indexOf(step) + 1] ?? null;

export const stepScheme = (step: Step) => STEPS[step].scheme;

export const continueLabel = (step: Step) => STEPS[step].continueLabel;

/** The steps with a long list on them, which need a darker picture behind the text. */
export const isTallStep = (step: Step) => step === "DNA" || step === "CREW" || step === "TUTORIAL";

/** Identity, vibe and crew answers are saved as you go; the tour just moves on. */
export const savesProfile = (step: Step) => step === "IDENTITY" || step === "DNA" || step === "CREW";

interface ContinueState {
  isUploading: boolean;
  isSubmitting: boolean;
  vibeCount: number;
  crew: string;
}

export function canContinue(step: Step, state: ContinueState): boolean {
  if (state.isSubmitting) return false;
  if (step === "IDENTITY") return !state.isUploading;
  if (step === "DNA") return state.vibeCount > 0;
  if (step === "CREW") return !!state.crew;
  return true;
}
