import config from "./firebase-applet-config.json";

/** The same Firebase project as the old site. These values are public by design: the Firestore rules decide who may write. */
export const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  appId: config.appId,
};
export const firebaseDatabase = config.firestoreDatabaseId === "(default)" ? "" : config.firestoreDatabaseId;
/** Google accounts that may edit the site. Each one must also be allowed by isSiteOwner() in firestore-additions.rules. */
export const OWNERS = ["mohitp846@gmail.com"];
export const hasFirebase = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
