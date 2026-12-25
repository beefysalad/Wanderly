import { toast } from "sonner";

/** Signing out needs the server, so say so rather than leave someone thinking they are out. */
export const signOutFailed = () => toast.error("Couldn't sign you out. Check your connection and try again.");
