import { useEffect, useState, type ChangeEvent } from "react";
import { imageFileProblem } from "@/src/hooks/useImageUpload";
import { photoErrorMessage, shrinkImage } from "@/src/lib/utils/shrinkImage";

interface Picked {
  file: File;
  preview: string;
}

/** A cover photo chosen but not uploaded yet, with an address to preview it at. */
export function useCoverPhoto() {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The browser keeps the photo in memory until its preview address is given up.
  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.preview);
  }, [picked]);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const problem = imageFileProblem(file);
    setError(problem);
    if (problem) return;

    setPreparing(true);
    try {
      const small = await shrinkImage(file);
      setPicked({ file: small, preview: URL.createObjectURL(small) });
    } catch (err) {
      setError(photoErrorMessage(err, "Couldn't open that photo. Try another one."));
    } finally {
      setPreparing(false);
    }
  };

  const clear = () => {
    setPicked(null);
    setError(null);
  };

  return { file: picked?.file ?? null, preview: picked?.preview ?? null, preparing, error, setError, pick, clear };
}
