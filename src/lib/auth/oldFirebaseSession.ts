// Before Better Auth, sign-ins lived in Firebase's browser storage. This trades what is left of one for
// a session of our own, once. It can go, with the firebase package, 90 days after the switch.
import axios from "axios";
import type { Auth } from "firebase/auth";
import { errorCode } from "@/src/lib/utils/errorCode";

const DONE_KEY = "wanderly_firebase_done";
const DATABASE = "firebaseLocalStorageDb";
const NETWORK_ERROR = "auth/network-request-failed";

const isDone = () => localStorage.getItem(DONE_KEY) === "1";
const markDone = () => localStorage.setItem(DONE_KEY, "1");

/** Whether Firebase left anything here, without loading it to find out. */
async function mayHaveOldSession(): Promise<boolean> {
  if (isDone()) return false;
  if (!indexedDB.databases) return true;
  const databases = await indexedDB.databases().catch(() => null);
  const found = !databases || databases.some(({ name }) => name === DATABASE);
  if (!found) markDone();
  return found;
}

async function openFirebase() {
  const [{ getApps, initializeApp }, { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth, getAuth }] =
    await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const [existing] = getApps();
  if (existing) return getAuth(existing);
  const app = initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });
  return initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
}

/** Leaves Firebase's session behind for good, so that signing out can't be undone by a trade. */
export async function forgetOldSession(): Promise<void> {
  if (isDone()) return;
  markDone();
  indexedDB.deleteDatabase(DATABASE);
}

async function idToken(firebase: Auth): Promise<string | null> {
  await firebase.authStateReady();
  try {
    return (await firebase.currentUser?.getIdToken()) ?? null;
  } catch (error) {
    if (errorCode(error) === NETWORK_ERROR) throw error;
    return null;
  }
}

async function trade(firebase: Auth): Promise<boolean> {
  const token = await idToken(firebase);
  if (!token) return false;
  try {
    await axios.post("/api/auth/firebase-session", { idToken: token });
    return true;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return false;
    throw error;
  }
}

/**
 * Trades the old session, if there is one, and returns what `readSession` then finds. Tabs take turns,
 * so the second finds the first one's session. Throws when it is worth trying again.
 */
export async function carryOverOldSession<T>(readSession: () => Promise<T | null>): Promise<T | null> {
  if (!(await mayHaveOldSession())) return null;

  const run = async () => {
    const already = await readSession();
    if (already || isDone()) return already;
    const firebase = await openFirebase();
    const session = (await trade(firebase)) ? await readSession() : null;
    // Its storage can't be deleted while Firebase has it open, so empty it first.
    await firebase.signOut().catch(() => undefined);
    await forgetOldSession();
    return session;
  };
  return navigator.locks ? navigator.locks.request("wanderly-old-session", run) : run();
}
