/** The user this tab is showing, for the request header the server checks. Set by `AuthProvider`. */
let shownUserId: string | null = null;

export const getShownUserId = () => shownUserId;
export const setShownUserId = (id: string | null) => {
  shownUserId = id;
};
