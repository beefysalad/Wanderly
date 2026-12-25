import type { SessionUser } from "@/src/hooks/useSession";

/**
 * - `public`: rendered for everyone straight away, never waits for the session.
 * - `guestOnly`: signed-in users are sent on into the app.
 * - `protected`: signed-out visitors are sent to the landing page.
 */
export type RouteAccess = "public" | "guestOnly" | "protected";

const GUEST_ONLY_ROUTES = ["/login", "/register", "/forgot-password"];
const PUBLIC_ROUTES = [
  "/", "/about", "/faq", "/reviews", "/how-to", "/features", "/how-it-works", "/privacy", "/terms",
  // Opened from an email, maybe in a browser that is signed in already.
  "/reset-password",
];
// Guest views, invites and admin pages decide access themselves (group-code session, invite flow, admin check).
const PUBLIC_PREFIXES = ["/guest", "/invite", "/admin"];

export function routeAccess(pathname: string): RouteAccess {
  if (GUEST_ONLY_ROUTES.includes(pathname)) return "guestOnly";
  if (PUBLIC_ROUTES.includes(pathname) || PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return "public";
  }
  return "protected";
}

export interface GuardOutcome {
  render: boolean;
  redirectTo: string | null;
}

/** What a guarded route shows for who is signed in; public routes never reach the guard. */
export function guardOutcome(
  access: Exclude<RouteAccess, "public">,
  { user, loading, next }: { user: SessionUser | null; loading: boolean; next: string },
): GuardOutcome {
  if (loading) return { render: false, redirectTo: null };
  if (access === "protected" && !user) return { render: false, redirectTo: "/" };
  if (access === "guestOnly" && user) return { render: false, redirectTo: next };
  return { render: true, redirectTo: null };
}
