import type { Metadata } from "next";
import { TermsOfUse } from "@/src/app/components/pages/Legal/TermsOfUse";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using Wanderly: accounts, group codes, shared expenses and what we can and can't promise.",
};

export default function TermsPage() {
  return <TermsOfUse />;
}
