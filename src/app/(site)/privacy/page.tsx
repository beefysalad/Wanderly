import type { Metadata } from "next";
import { PrivacyPolicy } from "@/src/app/components/pages/Legal/PrivacyPolicy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Wanderly collects, who can see your trips, which services it relies on and how to delete your data.",
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
