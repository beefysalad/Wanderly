import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/src/lib/app-info";
import { SitePage } from "../../shared/Site/SitePage";

interface LegalPageProps {
  title: string;
  /** When the wording last changed, spelled out. */
  updated: string;
  children: ReactNode;
}

/** The plain reading layout of the privacy policy and the terms. */
export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <SitePage>
      <article className='legal'>
        <h1>{title}</h1>
        <p className='when'>Last updated {updated}</p>
        {children}
      </article>
    </SitePage>
  );
}

export function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
