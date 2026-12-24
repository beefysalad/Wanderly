import { Calendar, House, User, Users, type LucideIcon } from "lucide-react";

export type NavKey = "home" | "trips" | "groups" | "profile";

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Column in the phone tab bar; the middle one (2) is the Add button. */
  column: number;
}

export const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Home", href: "/dashboard", icon: House, column: 0 },
  { key: "trips", label: "Trips", href: "/trips", icon: Calendar, column: 1 },
  { key: "groups", label: "Groups", href: "/groups", icon: Users, column: 3 },
  { key: "profile", label: "Profile", href: "/profile", icon: User, column: 4 },
];

/** Which nav item a page belongs to. Alerts belong to none: they open from the bell. */
export function activeNavKey(pathname: string): NavKey | null {
  if (pathname === "/dashboard") return "home";
  if (pathname.startsWith("/trips")) return "trips";
  if (pathname.startsWith("/notifications")) return null;
  if (pathname.startsWith("/profile") || pathname.startsWith("/admin")) return "profile";
  return "groups";
}

const TOP_LEVEL = ["/dashboard", "/trips", "/groups", "/profile", "/notifications"];

/** The phone tab bar only shows on the top-level pages; anything deeper has a back button instead. */
export function showsTabBar(pathname: string): boolean {
  return TOP_LEVEL.includes(pathname);
}

/** The transition for going from one nav item to another, so pages slide the way the tab bar moves. */
export function navDirection(from: NavKey | null, to: NavKey): "nav-back" | "nav-forward" {
  const column = (key: NavKey | null) => NAV_ITEMS.find((item) => item.key === key)?.column ?? 0;
  return column(to) < column(from) ? "nav-back" : "nav-forward";
}

/** The group whose page is open, for highlighting it in the sidebar list. */
export function activeGroupId(pathname: string): string | null {
  const match = pathname.match(/^\/group\/([^/]+)/);
  if (!match || match[1] === "create" || match[1] === "join") return null;
  return match[1];
}
