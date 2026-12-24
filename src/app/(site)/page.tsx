import { isDev } from "@/src/lib/app-info";
import type { Metadata } from "next";
import LandingPage from "@/src/app/components/pages/LandingPage";

export const metadata: Metadata = {
  // Absolute, so the root layout's template doesn't add "| Wanderly" to a title that starts with it.
  title: { absolute: `Wanderly: plan group trips together${isDev() ? " (Development)" : ""}` },
  description:
    "One shared itinerary, one expense ledger and a six-character code that lets the whole group in. Plan the trip, split the costs, settle up.",
};

export default function Home() {
  return <LandingPage />;
}
