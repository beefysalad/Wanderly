import { FOOTER_EXPLORE, FOOTER_LEGAL, FOOTER_START } from "./nav";
import { SiteLink } from "./SiteLink";
import { SiteLogo } from "./SiteLogo";

export function SiteFooter() {
  return (
    <footer>
      <div className='wrap'>
        <div className='cols'>
          <div>
            <SiteLogo />
            <p>Group trip planning without the seventeen open tabs.</p>
          </div>
          {[FOOTER_EXPLORE, FOOTER_START].map((links) => (
            <div key={links[0].href}>
              {links.map((link) => (
                <SiteLink key={link.href} href={link.href}>
                  {link.label}
                </SiteLink>
              ))}
            </div>
          ))}
        </div>
        <div className='legal-row'>
          <small>© 2026 Wanderly</small>
          {FOOTER_LEGAL.map((link) => (
            <SiteLink key={link.href} href={link.href}>
              {link.label}
            </SiteLink>
          ))}
        </div>
      </div>
    </footer>
  );
}
