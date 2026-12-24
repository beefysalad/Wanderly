import type { ReactNode } from "react";
import type { Back } from "../Kit/TopBar";
import { Title } from "../Kit/Title";
import { AppShell } from "./AppShell";

interface FormPageProps {
  back: Back;
  title: string;
  /** One line under the title. */
  lead?: ReactNode;
  children: ReactNode;
}

/** A signed-in form page: back button, big title, and the form. */
export function FormPage({ back, title, lead, children }: FormPageProps) {
  return (
    <AppShell back={back} bodyClass='form'>
      <Title>{title}</Title>
      {lead ? <p className='lead'>{lead}</p> : null}
      {children}
    </AppShell>
  );
}
