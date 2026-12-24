export type Landscape = "sea" | "hills" | "trees" | "city" | "road";

export interface VibeArt {
  /** The vibe's own colour, for calendars and small marks. */
  color: string;
  kind: Landscape;
  /** Sky gradient, top to horizon. */
  sky: [string, string, string];
  sun: string;
  /** Land and water, far to near. */
  land: [string, string, string, string];
}

/** One landscape per group colour scheme (the keys are what the database stores). */
export const VIBE_ART = {
  blue: { color: "#60a5fa", kind: "sea", sky: ["#1e3a8a", "#f97316", "#fcd34d"], sun: "#fffbeb", land: ["#c2410c", "#1d4ed8", "#172554", "#020617"] },
  orange: { color: "#fb923c", kind: "hills", sky: ["#7c2d12", "#ea580c", "#fcd34d"], sun: "#fde68a", land: ["#c2410c", "#9a3412", "#5b1d0a", "#1c0a03"] },
  green: { color: "#4ade80", kind: "trees", sky: ["#134e4a", "#5f9e7a", "#fde68a"], sun: "#fef9c3", land: ["#3f7d5e", "#1f5a40", "#0f3a28", "#04150d"] },
  purple: { color: "#c084fc", kind: "city", sky: ["#070b24", "#2e2a6b", "#f97316"], sun: "#fde68a", land: ["#3b2f7a", "#231c56", "#120e33", "#050514"] },
  pink: { color: "#f472b6", kind: "hills", sky: ["#4a1942", "#db2777", "#fdba74"], sun: "#fff1f2", land: ["#9d174d", "#701a4b", "#3f0f33", "#170614"] },
  red: { color: "#f87171", kind: "sea", sky: ["#450a0a", "#dc2626", "#fbbf24"], sun: "#fef3c7", land: ["#991b1b", "#7f1d1d", "#450a0a", "#160303"] },
  amber: { color: "#fbbf24", kind: "road", sky: ["#1e3a8a", "#f59e0b", "#fde68a"], sun: "#fffbeb", land: ["#b45309", "#92400e", "#4a1f06", "#1a0b02"] },
  emerald: { color: "#34d399", kind: "trees", sky: ["#042f2e", "#0f766e", "#fcd34d"], sun: "#fef3c7", land: ["#115e59", "#134e4a", "#083532", "#021413"] },
  indigo: { color: "#818cf8", kind: "city", sky: ["#1e1b4b", "#4f46e5", "#fdba74"], sun: "#fff7ed", land: ["#3730a3", "#312e81", "#1e1b4b", "#0a0920"] },
  cyan: { color: "#22d3ee", kind: "sea", sky: ["#0c4a6e", "#0ea5e9", "#fef08a"], sun: "#fffbeb", land: ["#0369a1", "#0e7490", "#164e63", "#041c26"] },
} satisfies Record<string, VibeArt>;

export type VibeKey = keyof typeof VIBE_ART;

/** The landscape for a stored colour scheme; an unknown or missing one gets the default group vibe. */
export function vibeArt(scheme?: string | null): VibeArt {
  return scheme && Object.hasOwn(VIBE_ART, scheme) ? VIBE_ART[scheme as VibeKey] : VIBE_ART.orange;
}
