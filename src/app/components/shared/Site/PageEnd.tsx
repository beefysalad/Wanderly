import { SiteLink } from "./SiteLink";

interface PageEndLink {
  href: string;
  label: string;
}

interface PageEndProps {
  title: string;
  lead: string;
  primary: PageEndLink;
  secondary: PageEndLink;
}

/** The closing call to action of every inner page. */
export function PageEnd({ title, lead, primary, secondary }: PageEndProps) {
  return (
    <section className='end'>
      <div className='wrap'>
        <h2 data-in='scale'>{title}</h2>
        <p className='lead' data-in='blur'>
          {lead}
        </p>
        <div className='row' data-in='up'>
          <SiteLink className='btn sun' href={primary.href}>
            {primary.label}
          </SiteLink>
          <SiteLink className='btn line' href={secondary.href}>
            {secondary.label}
          </SiteLink>
        </div>
      </div>
    </section>
  );
}
