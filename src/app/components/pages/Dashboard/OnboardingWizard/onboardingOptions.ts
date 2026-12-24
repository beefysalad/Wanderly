import {
  Baby,
  Backpack,
  Building2,
  Gem,
  Heart,
  Palmtree,
  User as UserIcon,
  Users,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type Step = "WELCOME" | "IDENTITY" | "DNA" | "CREW" | "TUTORIAL" | "ACTION";

export interface Choice {
  /** What is saved on the profile; keep it stable. */
  id: string;
  icon: LucideIcon;
  label: string;
  desc: string;
}

export const VIBES: Choice[] = [
  { id: "Backpacker", icon: Backpack, label: "Backpacker", desc: "Budget and hostels" },
  { id: "Luxury", icon: Gem, label: "Luxury", desc: "Comfort and hotels" },
  { id: "City", icon: Building2, label: "City explorer", desc: "Culture and nightlife" },
  { id: "Nature", icon: Palmtree, label: "Nature lover", desc: "Beach and hiking" },
  { id: "Foodie", icon: Utensils, label: "Foodie", desc: "Local eats" },
  { id: "Adventure", icon: Zap, label: "Adventurer", desc: "Thrills and action" },
];

export const CREWS: Choice[] = [
  { id: "Solo", icon: UserIcon, label: "Solo", desc: "Just me and the world" },
  { id: "Couple", icon: Heart, label: "Couple", desc: "Romantic getaways" },
  { id: "Friends", icon: Users, label: "Friends", desc: "Squad on tour" },
  { id: "Family", icon: Baby, label: "Family", desc: "Making memories" },
];
