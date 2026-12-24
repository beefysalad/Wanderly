import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useImageUpload } from "@/src/hooks/useImageUpload";
import { useUpdateProfile } from "@/src/hooks/useProfile";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { logger } from "@/src/lib/logger";
import type { User } from "@/src/shared/types";
import type { Step } from "./onboardingOptions";
import { buildProfileUpdates } from "./onboardingProfile";
import { canContinue, nextStep, previousStep, savesProfile } from "./onboardingSteps";

export function useOnboardingWizard(user: User, onComplete: () => void) {
  const [step, setStep] = useState<Step>("WELCOME");
  const [goingBack, setGoingBack] = useState(false);

  // Identity State
  const displayName = user.name || "";
  const [imageUrl, setImageUrl] = useState(user.imageUrl || user.avatar || "");
  const [bucketList, setBucketList] = useState("");
  const {
    uploading: isUploading,
    uploadError,
    handleImageUpload,
  } = useImageUpload({ folder: "users/avatars", onUploaded: setImageUrl });

  // Preference State
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [selectedCrew, setSelectedCrew] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateProfile = useUpdateProfile();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleVibe = (id: string) => {
    setSelectedVibes((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  };

  const handleUpdateProfile = async (nextStep: Step) => {
    try {
      setIsSubmitting(true);

      const updates = buildProfileUpdates(user.bio || "", {
        displayName,
        imageUrl,
        bucketList,
        selectedVibes,
        selectedCrew,
      });

      if (Object.keys(updates).length > 0) {
        await updateProfile.mutateAsync(updates);
      }

      setStep(nextStep);
    } catch (error) {
      logger.error("Failed to update profile", error);
      toast.error(apiErrorMessage(error, "That didn't save. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteOnboarding = async (
    nextAction?: "CREATE_GROUP" | "JOIN_GROUP",
  ) => {
    try {
      setIsSubmitting(true);
      await updateProfile.mutateAsync({ hasCompletedOnboarding: true });

      if (nextAction === "CREATE_GROUP") {
        router.push("/group/create");
      } else if (nextAction === "JOIN_GROUP") {
        router.push("/group/join");
      } else {
        onComplete();
      }
    } catch (error) {
      logger.error("Failed to complete onboarding", error);
      toast.error(apiErrorMessage(error, "That didn't save. Please try again."));
      setIsSubmitting(false);
    }
  };

  // The bottom bar's Continue and Back: answers are saved on the way forward, never on the way back.
  const proceed = () => {
    const next = nextStep(step);
    if (!next) return;
    setGoingBack(false);
    if (savesProfile(step)) void handleUpdateProfile(next);
    else setStep(next);
  };

  const goBack = () => {
    const previous = previousStep(step);
    if (!previous) return;
    setGoingBack(true);
    setStep(previous);
  };

  const continueEnabled = canContinue(step, {
    isUploading,
    isSubmitting,
    vibeCount: selectedVibes.length,
    crew: selectedCrew,
  });

  return {
    step,
    goingBack,
    proceed,
    goBack,
    continueEnabled,
    displayName,
    imageUrl,
    bucketList,
    setBucketList,
    uploadError,
    isUploading,
    selectedVibes,
    selectedCrew,
    setSelectedCrew,
    isSubmitting,
    fileInputRef,
    handleImageUpload,
    toggleVibe,
    handleCompleteOnboarding,
  };
}
