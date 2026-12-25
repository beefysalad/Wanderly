/**
 * Request header with the id of the user a page is showing. The session cookie is shared by every tab,
 * so a tab left open while someone else logs in would otherwise save its changes to their account.
 */
export const SIGNED_IN_AS = "x-signed-in-as";
