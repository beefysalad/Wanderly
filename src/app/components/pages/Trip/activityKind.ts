import { Bike, Bus, Car, CarTaxiFront, Footprints, Plane, Ship, Ticket, TrainFront, type LucideIcon } from "lucide-react";
import type { Activity } from "@/src/shared/types";

interface ActivityKind {
  icon: LucideIcon;
  color: string;
  /** Light text on this colour. */
  light: boolean;
}

const MODE_ICON: Record<string, LucideIcon> = {
  car: Car,
  bus: Bus,
  commute: Bus,
  taxi: CarTaxiFront,
  train: TrainFront,
  walking: Footprints,
  boat: Ship,
  bike: Bike,
};

/** How an activity looks. Its type isn't stored, so this goes by how you get there. */
export function activityKind({ transportationMode }: Pick<Activity, "transportationMode">): ActivityKind {
  if (transportationMode === "plane") return { icon: Plane, color: "#1d4ed8", light: true };
  if (transportationMode) return { icon: MODE_ICON[transportationMode] ?? Car, color: "#a78bfa", light: false };
  return { icon: Ticket, color: "#f97316", light: false };
}
