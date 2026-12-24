import { browserStore } from "./browser";
import { firebaseStore } from "./firebase";
import { hasFirebase } from "./firebase-config";

/** Firebase when it is connected, otherwise this browser. */
export const siteStore = hasFirebase ? firebaseStore : browserStore;
