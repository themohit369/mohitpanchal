/* Where the dashboard keeps the owner's changes: the site's own Firebase project.
   The key below is public by design. The Firestore rules decide who may write: only the owner's Google account. */
const PROJECT = 'mohitpanchal-portfolio', KEY = 'AIzaSyBM92uvPOECKIoV6DyI8ZcNUmsMVtWlcQk', APP = '1:205279803400:web:e1bd434aa16c771e9179bd', OWNERS = ['mohitp846@gmail.com'];
const DOC = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/site_v3/live?key=${KEY}`;
const DRAFT = /^(localhost|127\.)/.test(location.hostname);
let rev = 0;
/** What every visitor sees. The site opens at once with the copy it knows: the one of the last visit, or the one it was built with (SEED: nothing changed in the dashboard so far). The newest one is asked for meanwhile; if it is another one, the page starts again with it while the loader still covers it, else it is there from the next visit on (2 Jan 2027: the page used to wait for the answer). */
const SEED = { rev: 10, now: {} }, KNOWN = 'mp-known'; const keep = (k) => { try { localStorage[KNOWN] = JSON.stringify(k); return true; } catch { return false; } };
let asked; export const read = () => (asked ??= first());
async function first() {
  let k = null; try { k = JSON.parse(localStorage[KNOWN] || 'null'); } catch { /* private window */ } if (!k?.now || !(k.rev >= SEED.rev)) k = SEED; rev = k.rev;
  ask().then((n) => { if (!n) return; if (JSON.stringify(n.now) === JSON.stringify(k.now)) { rev = n.rev; return; } if (!keep(n) || !document.querySelector('#load')) return; try { if (sessionStorage['mp-re'] === String(n.rev)) return; sessionStorage['mp-re'] = n.rev; } catch { return; } location.reload(); });
  return k.now;
}
async function ask() {
  try {
    const r = await fetch(DOC, { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) return null;
    const f = (await r.json()).fields || {}; return { rev: Number(f.rev?.integerValue) || 0, now: JSON.parse(f.json?.stringValue || '{}').site3d || {} };
  } catch { return null; }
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
    }); rev++; keep({ rev, now: edits });
  } catch (e) { throw oops({ 'permission-denied': 'not_writer', 'resource-exhausted': 'rate_limited' }[e?.code] || e?.code || 'unknown'); }
}
/** One file fits in one Firestore document, so 740 KB is the most. */
export async function upload(blob) {
  if (blob.size > 740000) throw oops('too_large'); if (!/^(image\/(webp|png|jpeg|gif)|application\/pdf)$/.test(blob.type)) throw oops('unsupported_type');
  const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => no(oops('unknown')); r.readAsDataURL(blob); }), { fb, db } = await connect();
  try { return { id: (await fb.addDoc(fb.collection(db, 'site_media'), { type: blob.type, data })).id }; } catch (e) { throw oops({ 'permission-denied': 'not_writer', 'resource-exhausted': 'quota_or_state' }[e?.code] || 'unknown'); }
}
export { DRAFT };
