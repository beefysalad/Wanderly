import type { Group, Trip } from "@/src/shared/types";
import { VIBE_ART, vibeArt, type VibeKey } from "./Kit/art/vibes";

const SCHEMES = Object.keys(VIBE_ART) as VibeKey[];

/** The landscape a trip gets from its id: always the same one, and never the one its group has. */
export function tripScheme(tripId: string, groupScheme?: string | null): VibeKey {
  const groupArt = vibeArt(groupScheme);
  const others = SCHEMES.filter((scheme) => VIBE_ART[scheme] !== groupArt);
  let hash = 0;
  for (const letter of tripId) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return others[hash % others.length];
}

export interface Picture {
  colorScheme: VibeKey;
  coverImage?: string;
}

/** What to show for a trip: its own photo or its own landscape, never the group's. */
export function tripPicture(trip: Trip, group: Group): Picture {
  return { colorScheme: tripScheme(trip.id, group.colorScheme), coverImage: trip.coverImage };
}
