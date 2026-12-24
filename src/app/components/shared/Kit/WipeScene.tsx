"use client";

import { useEffect, useState } from "react";
import { VibeScene } from "./art/VibePicture";

const WIPE_MS = 900;

/** A landscape that the next one wipes over when the scheme changes. */
export function WipeScene({ scheme }: { scheme: string }) {
  const [scenes, setScenes] = useState([{ id: 0, scheme }]);
  const top = scenes[scenes.length - 1];

  if (top.scheme !== scheme) setScenes([...scenes, { id: top.id + 1, scheme }]);

  // Once the new one covers everything, the old ones can go.
  useEffect(() => {
    if (scenes.length === 1) return;
    const timer = setTimeout(() => setScenes((current) => current.slice(-1)), WIPE_MS);
    return () => clearTimeout(timer);
  }, [scenes]);

  return scenes.map(({ id, scheme: shown }) => <VibeScene key={id} scheme={shown} wipe={id > 0} />);
}
