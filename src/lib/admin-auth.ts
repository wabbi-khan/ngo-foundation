// Server-only: checks that a request comes from a signed-in gallery admin.
import { createRemoteJWKSet, jwtVerify } from "jose";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "";
// Google's public keys for Firebase login tokens.
const firebaseKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/** Verifies a Firebase ID token and that its email is in ADMIN_EMAILS. Returns the email, or throws. */
export async function requireAdmin(idToken: string) {
  if (!projectId) throw new Error("Firebase is not configured.");
  if (typeof idToken !== "string" || !idToken) throw new Error("Please sign in again.");
  let email: string | undefined;
  try {
    const { payload } = await jwtVerify(idToken, firebaseKeys, {
      algorithms: ["RS256"], // the only algorithm Firebase signs with
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["sub", "exp", "iat", "auth_time"],
    });
    // Only email + password sign-ins count (not anonymous or other providers).
    const provider = (payload.firebase as { sign_in_provider?: string } | undefined)?.sign_in_provider;
    if (provider !== "password") throw new Error("wrong provider");
    email = typeof payload.email === "string" ? payload.email.toLowerCase() : undefined;
  } catch {
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!email || !adminEmails().includes(email)) {
    throw new Error("This account is not allowed to manage the gallery.");
  }
  return email;
}
