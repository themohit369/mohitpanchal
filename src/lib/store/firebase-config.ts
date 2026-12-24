/** Filled from the environment. See .env.example. */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};
export const firebaseDatabase = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ?? "";
export const OWNERS = (process.env.NEXT_PUBLIC_OWNER_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
export const hasFirebase = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
