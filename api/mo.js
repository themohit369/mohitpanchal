/* Keeps what visitors write to Mo, for the dashboard. It can only add lines, never read or change any (see firestore-additions.rules).
   Everything that arrives is treated as untrusted: only known fields, only text, cut to size. */
const DOCS = 'https://firestore.googleapis.com/v1/projects/mohitpanchal-portfolio/databases/(default)/documents/mo_chats', KEY = 'AIzaSyBM92uvPOECKIoV6DyI8ZcNUmsMVtWlcQk';
const seen = new Map(), PER = 60000, MOST = 20; /* 20 requests a minute from one address, per running copy of this function */
const busy = (ip) => { const n = Date.now(), l = (seen.get(ip) || []).filter((t) => n - t < PER); l.push(n); seen.set(ip, l); if (seen.size > 5000) seen.clear(); return l.length > MOST; };
const txt = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '');
const head = (req, k, n = 80) => { const v = req.headers[k]; try { return txt(decodeURIComponent(Array.isArray(v) ? v[0] : v || ''), n); } catch { return ''; } };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!/^application\/json\b/.test(req.headers['content-type'] || '') || Number(req.headers['content-length'] || 0) > 24000) return res.status(400).end();
  let from = ''; try { from = new URL(req.headers.origin).host; } catch { /* none */ } if (!from || from !== req.headers.host) return res.status(403).end();
  const ip = head(req, 'x-real-ip', 45) || head(req, 'x-forwarded-for', 200).split(',')[0].trim(); if (busy(ip)) return res.status(429).end();
  let b; try { b = req.body; } catch { return res.status(400).end(); } if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).end();
  const sid = txt(b.sid, 40); if (!/^[\w-]{8,40}$/.test(sid) || !Array.isArray(b.msgs) || !b.msgs.length) return res.status(400).end();
  const now = Date.now(), msgs = b.msgs.slice(0, 20).map((m) => ({ w: m?.w === 'you' ? 'you' : 'mo', t: txt(m?.t, 600), at: Math.abs(Number(m?.at) - now) < 864e5 ? Math.round(Number(m.at)) : now, ...(m?.miss ? { miss: 1 } : {}) })).filter((m) => m.t); if (!msgs.length) return res.status(400).end();
  const email = txt(b.email, 120).toLowerCase(), json = JSON.stringify({ msgs, name: txt(b.name, 60), email: /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,20}$/.test(email) ? email : '', ip, city: head(req, 'x-vercel-ip-city'), region: head(req, 'x-vercel-ip-country-region', 8), country: head(req, 'x-vercel-ip-country', 4), ipZone: head(req, 'x-vercel-ip-timezone', 50), tz: txt(b.tz, 50), lang: txt(b.lang, 20), page: txt(b.page, 120), ref: txt(b.ref, 200), screen: txt(b.screen, 20), agent: head(req, 'user-agent', 260) });
  if (json.length > 19000) return res.status(413).end();
  try {
    const r = await fetch(`${DOCS}?key=${KEY}&mask.fieldPaths=at`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000), body: JSON.stringify({ fields: { sid: { stringValue: sid }, at: { integerValue: String(now) }, json: { stringValue: json } } }) });
    return res.status(r.ok ? 204 : 502).end();
  } catch { return res.status(502).end(); }
};
