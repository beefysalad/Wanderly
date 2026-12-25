import axios from "axios";
import { SIGNED_IN_AS } from "@/src/shared/signedInAs";
import { getShownUserId } from "./auth/shownUser";
import { getGuestSession, refreshGuestToken } from "./guest-session";

// Create axios instance
const api = axios.create({
  baseURL: "/api",
});

// Signed-in requests carry the session cookie by themselves, and the server prefers it. A guest session
// sends its token too. The stored group code is never sent here; it is only exchanged for a token
// (see refreshGuestToken).
api.interceptors.request.use(async (config) => {
  const userId = getShownUserId();
  if (userId) config.headers[SIGNED_IN_AS] = userId;
  const guestSession = getGuestSession();
  if (guestSession) {
    const guestToken = guestSession.guestToken ?? (await refreshGuestToken());
    if (guestToken) config.headers["X-Guest-Token"] = guestToken;
  }
  return config;
});

// Response interceptor: an expired guest token is refreshed once and the request retried
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isGuestRequest = !!original?.headers?.["X-Guest-Token"];

    if (error.response?.status === 401 && isGuestRequest && !original._guestRetried) {
      original._guestRetried = true;
      const guestToken = await refreshGuestToken();
      if (guestToken) {
        original.headers["X-Guest-Token"] = guestToken;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
