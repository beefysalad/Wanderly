import { useEffect } from "react";
import { useGoogleSignIn } from "@/src/hooks/useSession";
import { logger } from "@/src/lib/logger";

/** "Continue with Google" for both forms. The button stays busy while the browser leaves for Google. */
export function useGoogleButton(next: string, onError: (message: string) => void) {
  const { mutate, reset, isPending, isSuccess } = useGoogleSignIn();

  // Pressing Back on Google's page can bring this one back exactly as it was left.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => event.persisted && reset();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [reset]);

  const signIn = () =>
    mutate(
      { next },
      {
        onError: (error) => {
          logger.error("Google sign-in didn't start", error);
          onError("Couldn't open Google. Please try again.");
        },
      },
    );
  return { signIn, loading: isPending || isSuccess };
}
