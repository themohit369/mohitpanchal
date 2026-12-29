/* Where the dashboard keeps the owner's changes: the site's own Firebase project.
   The key below is public by design. The Firestore rules decide who may write: only the owner's Google account. */
const PROJECT = 'mohitpanchal-portfolio', KEY = 'AIzaSyBM92uvPOECKIoV6DyI8ZcNUmsMVtWlcQk', APP = '1:205279803400:web:e1bd434aa16c771e9179bd', OWNERS = ['mohitp846@gmail.com'];
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/site_v3/live?key=${KEY}`;
const DRAFT = /^(localhost|127\.)/.test(location.hostname);
let rev = 0;
/** What every visitor sees. If it does not answer quickly, the site shows the content it was built with. */
export async function read() {
  try {
    const r = await fetch(DOC, { cache: 'no-store', signal: AbortSignal.timeout(2500) }); if (!r.ok) return {};
    const f = (await r.json()).fields || {}; rev = Number(f.rev?.integerValue) || 0; return JSON.parse(f.json?.stringValue || '{}').site3d || {};
  } catch { return {}; }
}
let ready = null;
const connect = () => (ready ??= import('../lib/firebase.js').then((fb) => { const app = fb.initializeApp({ apiKey: KEY, authDomain: `${PROJECT}.firebaseapp.com`, projectId: PROJECT, appId: APP }); return { fb, me: fb.getAuth(app), db: fb.getFirestore(app) }; }));
const owner = (u) => !!u?.emailVerified && OWNERS.includes((u.email || '').toLowerCase());
const oops = (code) => Object.assign(new Error(code), { code });
/** True when the owner is signed in on this device. */
export async function known() { const { me } = await connect(); await me.authStateReady(); return owner(me.currentUser); }
/** Has to be called from a click, or the browser blocks the Google window. */
export async function signIn() {
  const { fb, me } = await connect(), g = new fb.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
  await fb.signInWithPopup(me, g); if (owner(me.currentUser)) return true; await fb.signOut(me); return false;
}
export async function save(edits) {
  const { fb, db } = await connect(), live = fb.doc(db, 'site_v3', 'live'), json = JSON.stringify({ site3d: edits }); if (json.length > 900000) throw oops('too_large');
  try {
    await fb.runTransaction(db, async (tx) => {
      const b = (await tx.get(live)).data(); if ((b?.rev || 0) !== rev) throw oops('conflict');
      if (b) tx.set(fb.doc(db, 'site_v3', `h${b.rev}`), b); tx.set(live, { rev: rev + 1, at: Date.now(), json });
    }); rev++;
  } catch (e) { throw oops({ 'permission-denied': 'not_writer', 'resource-exhausted': 'rate_limited' }[e?.code] || e?.code || 'unknown'); }
}
/** One file fits in one Firestore document, so 740 KB is the most. */
export async function upload(blob) {
  if (blob.size > 740000) throw oops('too_large'); if (!/^(image\/(webp|png|jpeg|gif)|application\/pdf)$/.test(blob.type)) throw oops('unsupported_type');
  const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => no(oops('unknown')); r.readAsDataURL(blob); }), { fb, db } = await connect();
  try { return { id: (await fb.addDoc(fb.collection(db, 'site_media'), { type: blob.type, data })).id }; } catch (e) { throw oops({ 'permission-denied': 'not_writer', 'resource-exhausted': 'quota_or_state' }[e?.code] || 'unknown'); }
}
/** What visitors wrote to Mo, newest first. Only the owner may read it. */
export async function chats() { const { fb, db } = await connect(); return (await fb.getDocs(fb.query(fb.collection(db, 'mo_chats'), fb.orderBy('at', 'desc'), fb.limit(1500)))).docs.map((x) => ({ id: x.id, ...x.data() })); }
export async function drop(ids) { const { fb, db } = await connect(); for (let i = 0; i < ids.length; i += 400) { const b = fb.writeBatch(db); ids.slice(i, i + 400).forEach((id) => b.delete(fb.doc(db, 'mo_chats', id))); await b.commit(); } }
export { DRAFT };
