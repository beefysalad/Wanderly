import { BedDouble, Car, Plane, Ticket, type LucideIcon } from "lucide-react";

export type ActivityType = "general" | "flight" | "transport" | "accommodation";

interface ActivityTypeStyle {
  label: string;
  icon: LucideIcon;
  color: string;
  /** Light text on this colour. */
  light?: boolean;
  titleLabel: string;
  titlePlaceholder: string;
}

/** What can be added to a day, in the order it's offered. */
export const ACTIVITY_TYPES: Record<ActivityType, ActivityTypeStyle> = {
  general: {
    label: "General",
    icon: Ticket,
    color: "#f97316",
    titleLabel: "What are you doing?",
    titlePlaceholder: "e.g. Sunset on the boardwalk",
  },
  flight: {
    label: "Flight",
    icon: Plane,
    color: "#1d4ed8",
    light: true,
    titleLabel: "Airline and flight",
    titlePlaceholder: "e.g. Flight to Siargao",
  },
  transport: {
    label: "Transport",
    icon: Car,
    color: "#a78bfa",
    titleLabel: "What ride is it?",
    titlePlaceholder: "e.g. Van to the hostel",
  },
  accommodation: {
    label: "Hotel / Stay",
    icon: BedDouble,
    color: "#fbbf24",
    titleLabel: "Where are you staying?",
    titlePlaceholder: "e.g. Hostel in General Luna",
  },
};
