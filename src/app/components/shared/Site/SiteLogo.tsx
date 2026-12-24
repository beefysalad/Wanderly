import { SiteLink } from "./SiteLink";

/** The Sunbird mark: a sun over two wings that make a W. The same drawing as public/wanderly.svg. */
export function SunbirdMark() {
  return (
    <svg viewBox='0 0 64 64' aria-hidden='true'>
      <circle fill='#fbbf24' cx='32' cy='15' r='10' />
      <path fill='#f97316' d='M0 14Q15 14 23 37L32 29 41 37Q49 14 64 14L45 58 32 47 19 58Z' />
    </svg>
  );
}

export function SiteLogo({ onClick }: { onClick?: () => void }) {
  return (
    <SiteLink className='logo' href='/' onClick={onClick}>
      <SunbirdMark />
      Wanderly
    </SiteLink>
  );
}
