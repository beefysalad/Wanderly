"use client";

import { useState } from "react";
import type { Group } from "@/src/shared/types";
import { smallCoverUrl } from "@/src/lib/utils/imageUrl";
import { VibePicture, VibeScene } from "./VibePicture";

/** Remembers a photo that wouldn't load, so the landscape can take its place. A new photo gets its own try. */
function useCover(url?: string | null) {
  const [broken, setBroken] = useState<string | null>(null);
  return { src: url && url !== broken ? url : null, onError: () => setBroken(url ?? null) };
}

/** A group's cover photo, or its vibe's landscape, for cards and rows. */
export function GroupPicture({ group }: { group: Pick<Group, "colorScheme" | "coverImage"> }) {
  const { src, onError } = useCover(group.coverImage && smallCoverUrl(group.coverImage));
  if (!src) return <VibePicture scheme={group.colorScheme} />;

  return (
    <div className='pic'>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt='' decoding='async' onError={onError} />
    </div>
  );
}

interface CoverSceneProps {
  scheme?: string | null;
  cover?: string | null;
}

/** The same for the top of a page. The photo is one layer, where a landscape has four. */
export function CoverScene({ scheme, cover }: CoverSceneProps) {
  const { src, onError } = useCover(cover);
  if (!src) return <VibeScene scheme={scheme} />;

  return (
    <div className='pic scene'>
      <div data-layer={0}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt='' decoding='async' onError={onError} />
      </div>
    </div>
  );
}
