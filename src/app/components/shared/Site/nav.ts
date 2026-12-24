export const HEADER_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/reviews", label: "Reviews" },
];

export const MENU_LINKS = [{ href: "/", label: "Home" }, ...HEADER_LINKS, { href: "/how-to", label: "How to" }];

export const FOOTER_EXPLORE = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/features", label: "Features" },
  { href: "/how-to", label: "How to" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/reviews", label: "Reviews" },
];

export const FOOTER_START = [
  { href: "/register", label: "Sign up" },
  { href: "/login", label: "Login" },
  { href: "/guest/join", label: "Join with a code" },
];

export const FOOTER_LEGAL = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const SWEPT = new Set([...[...MENU_LINKS, ...FOOTER_LEGAL].map((link) => link.href), "/login", "/register"]);

/** Whether going from one path to another plays the amber sweep: only between two different public pages. */
export function sweepsTo(from: string, href: string) {
  const path = href.split(/[?#]/)[0] || from;
  return path !== from && SWEPT.has(path);
}
