/* The content the site is built from: data.js, with what the owner changed in the dashboard laid over it.
   The changes are kept in Firebase (js/store.js) and read before the site opens, so every visitor gets them at once. */
import D from './data.js';
import { read } from './store.js';

const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
/** Lays changes over the content: objects are merged, lists and words replaced, null takes a thing away. */
export const lay = (to, ch) => { for (const [k, v] of Object.entries(ch || {})) { if (k === '__proto__') continue; if (v === null) delete to[k]; else if (plain(v) && plain(to[k])) lay(to[k], v); else to[k] = structuredClone(v); } return to; };
/** The other way round: only what differs. */
export const diff = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (!(k in b)) o[k] = null; else if (plain(a[k]) && plain(b[k])) { const d = diff(a[k], b[k]); if (Object.keys(d).length) o[k] = d; } else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) o[k] = b[k]; } return o; };

export const base = structuredClone(D);
export const saved = await read();
lay(D, saved.now);
export const content = structuredClone(D); /* as saved, before the repairs below */

/** Pictures and files uploaded in the dashboard carry their whole address. */
export const own = (n) => /^\/(media|_blob)\//.test(n || '');
export const hexNum = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0);
const good = (h) => /^(https?:\/\/|mailto:|tel:|#|\/)/i.test(h || '');

/* repairs: whatever is missing or was deleted must never stop the site */
for (const k of ['ac', 'ink', 'bg', 'pl']) if (!/^#[0-9a-f]{6}$/i.test(D.look[k])) D.look[k] = base.look[k];
{ const l = ['ac', 'ink', 'bg', 'pl'].filter((k) => D.look[k] !== base.look[k]).map((k) => `--${k}:${D.look[k]}`); if (l.length) document.querySelector('#look').textContent = `:root{${l.join(';')}}`; }
if (!D.projects.length) D.projects = structuredClone(base.projects);
const links = (l) => (l || []).filter((x) => x.name && good(x.href));
for (const k of ['social', 'footer', 'menu']) D.links[k] = links(D.links[k]);
D.extra = D.extra.map((x) => ({ ...x, href: good(x.href) ? x.href : '' })); D.projects.forEach((p) => { if (!good(p.link)) delete p.link; });
D.roles = D.roles.filter((r) => r.role || r.company).map((r) => ({ ...r, period: r.period || '', highlights: (r.highlights || []).filter((h) => h.text) }));
D.tools = D.tools.filter((t) => t.tools?.length); D.quotes = D.quotes.filter((q) => q.quote);
/* case studies follow each other in the order of the projects */
const row = [...new Set(D.projects.map((p) => p.case).filter((c) => D.cases[c]))];
for (const [slug, c] of Object.entries(D.cases)) {
  Object.assign(c, { slug, meta: c.meta || [], storySteps: c.storySteps || [], outcomeTags: c.outcomeTags || [] });
  if (!c.heroImage?.img) { const p = D.projects.find((q) => q.case === slug); c.heroImage = p ? { img: p.img, alt: p.alt } : null; }
  if (!D.cases[c.nextSlug] || c.nextSlug === slug || !row.includes(c.nextSlug)) c.nextSlug = row.length > 1 ? row[(row.indexOf(slug) + 1) % row.length] : '';
  if (!c.heroImage) delete D.cases[slug];
}

/** The secret: three clicks on the upper line of the corner name, then two on the lower one. Any five clicks on the name within ten seconds count, so that a click a little off does not spoil it. */
export const openers = (el, fn) => { let at = []; el.addEventListener('click', (e) => { if (!e.detail) return; const now = performance.now(); at = [...at.filter((t) => now - t < 10000), now]; if (at.length >= 5) { at = []; fn(); } }); };
export default D;
