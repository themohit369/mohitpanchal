import { firebaseConfig, firebaseDatabase, OWNERS } from "./firebase-config";
import { ConflictError, KEEP, packSaved, parseSaved, toDataUrl, type Saved, type Store } from "./types";

const SITE = "site_v3", MEDIA = "site_media";

async function connect() {
  const [{ getApps, initializeApp }, auth, fs] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return { auth, fs, me: auth.getAuth(app), db: firebaseDatabase ? fs.getFirestore(app, firebaseDatabase) : fs.getFirestore(app) };
}
let ready: ReturnType<typeof connect> | null = null;
const firebase = () => (ready ??= connect());

/** Saves to Firestore, so every visitor sees the change. The rules in firestore-additions.rules decide who may write. */
export const firebaseStore: Store = {
  reach: "everyone",
  async load() {
    const { fs, db } = await firebase();
    return parseSaved((await fs.getDocFromServer(fs.doc(db, SITE, "live"))).data());
  },
  async isOwner() {
    const { me } = await firebase();
    await me.authStateReady();
    return !!me.currentUser?.emailVerified && OWNERS.includes((me.currentUser.email ?? "").toLowerCase());
  },
  async account() {
    const { me } = await firebase();
    await me.authStateReady();
    return me.currentUser?.email ?? null;
  },
  async signIn() {
    const { auth, me } = await firebase(), google = new auth.GoogleAuthProvider();
    google.setCustomParameters({ prompt: "select_account" });
    await auth.signInWithPopup(me, google);
  },
  async save(data, base) {
    const { fs, db } = await firebase(), live = fs.doc(db, SITE, "live");
    const next = await fs.runTransaction(db, async (tx) => {
      const before = parseSaved((await tx.get(live)).data());
      if ((before?.rev ?? 0) !== base) throw new ConflictError();
      const now: Saved = { rev: base + 1, at: Date.now(), data };
      if (before) tx.set(fs.doc(db, SITE, `h${before.rev}`), packSaved(before));
      tx.set(live, packSaved(now));
      return now;
    });
    if (base > KEEP) await fs.deleteDoc(fs.doc(db, SITE, `h${base - KEEP}`)).catch(() => {});
    return next;
  },
  async upload(file) {
    // Files live in Firestore, which works on the free plan. One document holds up to 1 MB.
    if (file.size > 740_000) throw new Error("This file is over 740 KB. Make it smaller, or paste a link.");
    const { fs, db } = await firebase(), data = (await toDataUrl(file)).split(",")[1];
    const saved = await fs.addDoc(fs.collection(db, MEDIA), { type: file.type, data });
    return `/media/${saved.id}`;
  },
  async history() {
    const { fs, db } = await firebase();
    const list = await fs.getDocs(fs.query(fs.collection(db, SITE), fs.orderBy("rev", "desc"), fs.limit(KEEP + 1)));
    return list.docs.filter((d) => d.id !== "live").map((d) => parseSaved(d.data())).filter((s): s is Saved => !!s);
  },
};
