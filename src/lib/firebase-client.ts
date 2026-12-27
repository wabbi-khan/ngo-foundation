// Browser-side Firebase (login only). Loaded on the admin page, never on public pages.
import { getApp, getApps, initializeApp } from "firebase/app";
import { browserSessionPersistence, getAuth, initializeAuth, type Auth } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let auth: Auth | undefined;

/** Sign-in lasts until the browser is closed, so a shared computer doesn't stay logged in. */
export function firebaseAuth() {
  if (auth) return auth;
  if (getApps().length) return (auth = getAuth(getApp()));
  return (auth = initializeAuth(initializeApp(config), { persistence: browserSessionPersistence }));
}
