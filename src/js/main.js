import LOGO from './mohit-logo.js';
import * as aurora from './aurora.js';
import { under } from './under.js';
import { list, listPlay } from './list.js';
import { days, daysHtml } from './days.js';
import { BOOKS, ORDER, bookItem, bookPage, personal, sheets, tries } from './books.js';
import { setup as inspector } from './inspect.js';
import { liquid } from './liquid.js';
import { glass } from './glass.js';
import { steady } from './steady.js';
import * as mark from './mark.js';
import { veil } from './veil.js';
import { words as wordsAt } from './near.js';
import { Gate } from './gate.js';
import D, { hexNum, own, openers } from './live.js';
import { sound, LOUD } from './sound.js';
import * as GL from './gl.js';
let Path, LINES, HIGH, END, Parts, Rock, Roll, lostPage; /* the heavy parts come only where they are seen, see need() */ /* kept versions: './astra.js' (tunnel of rings), './brain.js' (room of black tiles, brain of ice, nerves), './path.js' (the same with a brain of glass, black and white), './into.js' (tunnel), './mind.js' (skull, gold, serpents), './deep.js' (star to particle in colour) */
/* the shadow before 28 Dec 13:40: { Shade, lostPage } from './shade.js'; the hungry zero before 28 Dec 05:50: { Zero, lostPage } from './zero.js'; the ice before 28 Dec 05:35: { Frost, lostPage } from './frost.js'; the cube before 28 Dec: { Cube, lostPage } from './cube.js' */
import VERS from './versions.js';
import { pathOf, routeAt, titleOf, seenPage, push as pushTo, keep as keepAt } from './routes.js';
import { naam } from './naam.js';
let heroName = null; /* the name on the home page, where the loader puts its own */

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), { touch, calm } = GL, fine = !touch;
const L = (n) => (own(n) ? n : (Math.min(innerWidth, screen.width) < 700 ? '/img/m/' : '/img/l/') + n), /* phones get lighter pictures */ S = (n) => (own(n) ? n : '/img/s/' + n), RESUME = D.links.resume;
const root = $('#view'), body = document.body, EASE = 'cubic-bezier(.16,1,.3,1)';

/* ---------- templates ---------- */
const AR = '<svg class="ar" viewBox="4.500 4.500 15 15" aria-hidden="true"><path d="M5.75 18.25L17.4 6.6M8.25 5.75L18.25 5.75L18.25 15.75" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5.75 18.25L17.4 6.6M8.25 5.75L18.25 5.75L18.25 15.75" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
const ext = (h, t, c = 'lnk') => `<a class="${c}" href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}${AR}</a>`;
const pill = (h, t, c = '') => `<a class="pill ${c}" href="${esc(h)}"${/^http|\.pdf$/.test(h) ? ' target="_blank" rel="noopener"' : ''}><span data-t="${esc(t)}">${esc(t)}</span><i></i></a>`;
const words = (t) => t.split(' ').map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
const H = (tag, t, c = '') => `<${tag} class="${c}" data-w>${words(t)}</${tag}>`;
const plus = '<div class="plus" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></div>';
const pic = (n, alt, c = '') => `<span class="pic ${c}"><img data-gl src="${L(n)}" alt="${esc(alt)}" loading="lazy" decoding="async"></span>`;
const byId = Object.fromEntries(D.projects.map((p) => [p.id, p]));
/* content may change later: a deleted project, an empty group or a missing field must never stop the site */
D.homeWork = D.homeWork.filter((id) => byId[id]); if (!D.homeWork.length) D.homeWork = D.projects.slice(0, 11).map((p) => p.id);
D.groups = D.groups.filter((g) => D.projects.some((p) => p.group === g.id));
const initials = (n) => String(n || '?').trim().split(/\s+/).map((w) => w[0]).filter((_, i, a) => !i || i === a.length - 1).join('').toUpperCase();
const face = (q) => (q.avatar ? `<img data-later="${S(q.avatar)}" alt="" width="56" height="56" loading="lazy" data-n="${esc(initials(q.name))}">` : `<i class="nm" aria-hidden="true">${esc(initials(q.name))}</i>`) + `<span>${[q.role, q.company].filter(Boolean).map(esc).join('<br>')}</span>`;
/** Four lines for the flight through the work: the hand made break if the sentence is still the same, else an even one. */
const flyLines = (t) => {
  const own = ['I believe great products happen', 'when clarity, systems,', '& human intuition', 'work together.']; if (own.join(' ') === t) return own;
  const w = t.split(/\s+/), out = []; let left = t.length; for (let i = 0; i < 4 && w.length; i++) { const want = left / (4 - i); let l = w.shift(); while (w.length && (i === 3 || l.length + w[0].length / 2 < want)) l += ' ' + w.shift(); out.push(l); left -= l.length + 1; } return out;
};
/** Work as a grid of pictures or as a list. The grid is what a visitor meets first; the choice holds while they stay. */
const evenWork = () => { const l = (D.homeTiles || D.homeWork).map((id) => byId[id]).filter(Boolean); if (l.length % 2 === 0) { const n = D.projects.find((p) => !l.includes(p)); if (n) l.push(n); } l.splice(1, 0, bookItem('atomic')); return l; }; /* one book among the projects, and never a gap at the end */
let kind = ''; /* the filter of the Work page; it stays when one comes back from a project or a book */
const tile = (p) => `<a class="tile" href="#${p.book || (D.cases[p.case] ? p.case : 'preview')}" ${p.book ? `data-bk="${p.book}"` : `data-id="${p.id}"`}>${pic(p.img, p.alt)}<span class="cp"><strong>${AR}<span>${esc(p.title)}</span></strong><span>${esc(p.category)}</span></span></a>`;
/** Experience: an open list, years on the left and the work on the right; the lines draw themselves on scroll. */
/** "Present" at the end of the period means the job is running; nothing else has to be set by hand. */
const running = (r) => /present|now|current/i.test(r.period.split(/[–—-]/).pop()), lamp = (r) => `<span class="st1${running(r) ? ' now' : ''}"><i></i>${running(r) ? 'Current' : 'Past'}</span>`;
const jobText = (h) => `${h.lead ? (h.href ? ext(h.href, h.lead) : `<b>${esc(h.lead)}</b>`) + ' ' : ''}${esc(h.text)}`;
/* newest first: the running job, then by the date a job ended */
const when = (r) => { if (running(r)) return Infinity; const d = Date.parse(`1 ${String(r.period).split(/[–—-]/).pop().trim()}`); return Number.isNaN(d) ? 0 : d; };
D.roles.sort((a, b) => when(b) - when(a) || 0);
/** Two round arrows, back and forward. */
const arrows = (what) => `<div class="ar2">${[['Previous', 'M15.5 4.75L8.25 12L15.5 19.25'], ['Next', 'M8.5 19.25L15.75 12L8.5 4.75']].map(([t, p]) => `<button type="button" aria-label="${t} ${what}"><svg viewBox="2 2 20 20" aria-hidden="true"><path d="${p}"/></svg></button>`).join('')}</div>`;
/** About page: every job as plain text to read, the newest first (the cards are on the home page) */
/* 1 Jan 2027 05:32, the user: the Muzli nomination is mentioned on the About page, under Experience */
const MUZLI = 'https://me.muz.li/mohit/mohit-panchal-ui-ux-designer-product-designer-remote-worldwide-2', award = () => `<section class="sec cv xpl rec"><h2 class="sr">Recognition</h2><div class="plq"><div class="stk"><img src="img/muzli-nominated.webp" alt="Muzli sticker: Nominated" width="512" height="512" draggable="false"><span aria-hidden="true"><i></i></span></div><div class="pt"><i class="mk" role="img" aria-label="Muzli"></i><p>Dec 2026</p></div><div class="pb"><div><h3>Nominated on Muzli</h3><p>For this portfolio website</p></div>${pill(MUZLI, 'View the nomination', 'white')}</div></div></section>`;
/* Experience on About, 1 Jan 2027 06:35: company, role and years at the left, the work at the right; a named client stands on its own with what it is and what was done */
const jobItem = (h) => { const s = h.lead && /^\((.+?)\):?\s*(?:and\s+)?(.*)$/.exec(h.text || ''), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1); return s ? `<li class="cl"><p class="cn">${h.href ? ext(h.href, h.lead) : esc(h.lead)}</p><p class="wt">${esc(s[1])}</p><p>${esc(cap(s[2]))}</p></li>` : `<li>${jobText(h)}</li>`; };
/* plain lines beside plain lines, then named clients beside named clients, 1 Jan 2027 07:50 */
const inPairs = (l) => { const c = l.filter((x) => x.startsWith('<li class="cl"')); return [...l.filter((x) => !c.includes(x)), ...c.map((x, i) => i ? x : x.replace('class="cl"', 'class="cl c1"'))]; };
const jobs = () => D.roles.length ? `<section class="sec cv xpl">${H('h2', 'Experience')}<ol>${D.roles.map((r) => `<li><div class="cw"><div class="in"><h3>${esc(r.company)}</h3><p class="ro">${esc(r.role)}</p><p class="yr">${esc(r.period)}${running(r) ? lamp(r) : ''}</p></div></div><div class="ct1"><ul>${inPairs(r.highlights.map(jobItem)).join('')}</ul>${r.tools ? `<ul class="tl" aria-label="Tools">${r.tools.replace(/\.$/, '').split(/,\s*/).map((t) => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</li>`).join('')}</ul>` : ''}</div></li>`).join('')}</ol></section>` : '';
const roles = () => `<section class="sec exp"><div class="hd">${H('h2', 'Experience')}<div class="hr">${pill(RESUME, 'Resume', 'dark bl')}</div></div><div class="fan">${D.roles.map((r, i) => `<a class="xc" href="#about" draggable="false" data-at=".cv h2" data-c="${i && i === D.roles.length - 1 && i % 3 === 0 ? 1 : i % 3}" aria-label="${esc(`${r.role}, ${r.company}, ${r.period}${running(r) ? ', current job' : ''}. Read more`)}"><span class="xi"><span class="yr">${esc(r.period)}${lamp(r)}</span><i class="dt"></i><b class="ro">${esc(r.role)}</b><b class="co">${esc(r.company)}</b><i class="dt"></i><span class="mo">Read more<i></i></span></span></a>`).join('')}</div>${arrows('job')}`;
/** Proof in numbers: one row, "{projects}" counts itself. */
const facts = (l) => (l?.length ? `<dl class="nums">${l.map((f) => `<div${f.wide ? ' class="wide"' : ''}><dt>${esc(f.label)}</dt><dd>${f.wide ? f.value.split(/,\s*|\s+and\s+/).map((x, i) => `${i ? '<i class="sr">, </i>' : ''}<span>${esc(x)}</span>`).join('') : esc(f.value.replace('{projects}', D.projects.length))}</dd></div>`).join('')}</dl>` : '');
/** The end of a case study leads on to the next one. */
/** The first numbers on Home, in the look of the Experience cards (1 Jan 2027, the user). */
const cards2 = (l) => (l || []).slice(0, 2).map((f, i) => `<a class="nc" href="${i ? '#work' : '#about'}"${i ? '' : ' data-at=".cv h2"'} data-c="${i ? 0 : 2}"><span class="lb1">${esc(f.label)}</span><i class="dt"></i><b class="nr">${esc(f.value.replace('{projects}', D.projects.length))}</b><i class="dt"></i><span class="mo">${i ? 'View all' : 'Read more'}<i></i></span></a>`).join('');
const nextCase = (c) => { const n = D.cases[c.nextSlug]; return n ? `<section class="sec"><a class="nxc" href="#${n.slug}"><span class="lb">Next project</span><span class="nxr"><strong>${esc(n.title)}</strong><span class="nxp" aria-hidden="true"><svg viewBox="2 2 20 20"><path d="M3.75 12L19 12M13.5 5.25L20.25 12L13.5 18.75" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><img src="${L(D.projects.find((p) => p.case === n.slug)?.img || n.heroImage.img)}" alt="" loading="lazy" decoding="async"></span></span></a></section>` : ''; };
/** The invitation above the footer, on every page. */
const letters = (t) => t.split(' ').map((w) => `<span>${[...w].map((c) => `<i data-c="${esc(c)}">${esc(c)}</i>`).join('')}</span>`).join(' ');
const together = () => { const t = D.site.together; return t ? `<section class="tog"><div class="yard"><div class="hd">${H('h2', t.title)}</div>${daysHtml(t, esc)}</div></section>` : ''; };
/** A wrong address: 4, a cube to solve and 4. */
const lostHtml = () => lostPage(pill('#home', 'Back to home'), pill('#work', 'See my work'));

/** Questions: one is open at a time, the words of the answer glide in. */
const faq = () => { const f = D.faq; return f?.list.length ? `<section class="sec faq">${H('h2', f.title)}<div>${f.list.map((q, i) => `<article${i ? '' : ' class="on"'}><h3><button type="button" aria-expanded="${!i}" aria-controls="faq${i}"><i></i><span>${esc(q.q)}</span></button></h3><div id="faq${i}"${i ? ' inert' : ''}><p>${esc(q.a)}</p></div></article>`).join('')}</div></section>` : ''; };
const REEL = `<button type="button" class="sr0" aria-label="Play showreel"><svg class="ring" viewBox="0 0 128 128" aria-hidden="true"><path id="arc" d="M64 64m-46.500 0a46.500 46.500 0 1 1 93 0a46.500 46.500 0 1 1-93 0" fill="none"/><text><textPath href="#arc" textLength="284" lengthAdjust="spacing">PLAY SHOWREEL • PLAY SHOWREEL • </textPath></text></svg><svg viewBox="0 0 128 128" aria-hidden="true"><g class="tri"><path d="M4 5.54L4 18.46Q4 19.361 4.451 20.14Q4.903 20.92 5.685 21.368Q6.467 21.815 7.368 21.811Q8.269 21.806 9.046 21.35L20.056 14.89Q20.826 14.439 21.269 13.665Q21.712 12.892 21.712 12Q21.712 11.108 21.269 10.335Q20.826 9.561 20.057 9.11L9.046 2.65Q8.269 2.194 7.368 2.189Q6.467 2.185 5.685 2.632Q4.903 3.08 4.451 3.86Q4 4.639 4 5.54Z" transform="translate(48.400 48) scale(1.33)"/></g></svg></button>`;
const coffee = D.links.footer.find((l) => /buymeacoffee\.com/.test(l.href)); /* the cup in the footer */
const NAMES = { 404: 'Page not found', home: 'Home', work: 'Work', about: 'About', ...Object.fromEntries(ORDER.map((k) => [k, BOOKS[k].name])), legal: 'Legal notice', privacy: 'Privacy policy', versions: 'Versions' };
const nameOf = (r) => NAMES[r] || D.cases[r]?.title || 'Home';
const NEXT = { home: 'work', work: 'about', about: 'atomic', atomic: 'laws', laws: 'system', system: 'grid', grid: 'type', type: 'logo', logo: 'fonts', fonts: 'home', legal: 'privacy', privacy: 'home', versions: 'work' };

/** One section made in the dashboard. */
const extra = (x) => { const b = x.button && x.href ? pill(x.href, x.button, 'dark') : '', img = x.img ? pic(x.img, x.alt, 'full') : '', head = x.heading ? H('h2', x.heading) : '', text = (x.text || '').split(/\n+/).filter(Boolean).map((t) => `<p class="mid2">${esc(t)}</p>`).join('');
  if (x.kind === 'big') return `<section class="sec say own">${H('p', x.heading || x.text || '', 'huge')}${b}</section>`;
  if (x.kind === 'image') return `<section class="sec own one">${head}${img}${text}${b}</section>`;
  if (x.kind === 'both') return `<section class="sec own abt"><div class="ph">${img}</div><div>${head}${text}${b}</div></section>`;
  return `<section class="sec own txt1">${head}<div>${text}${b}</div></section>`; };
const parts = (page, list) => list.map(([k, html]) => (k && D.show[page]?.[k] === false ? '' : html) + (k ? D.extra.filter((x) => x.page === page && x.after === k).map(extra).join('') : '')).join('');

const SOC = {
  LinkedIn: '<path d="M3.75 6.25A2.5 2.5 0 0 1 6.25 3.75L17.75 3.75A2.5 2.5 0 0 1 20.25 6.25L20.25 17.75A2.5 2.5 0 0 1 17.75 20.25L6.25 20.25A2.5 2.5 0 0 1 3.75 17.75ZM7.75 11L7.75 16.5M11.25 11V16.5M11.25 13.5A2.5 2.5 0 0 1 16.25 13.5V16.5"/><path d="M6.75 7.75A1 1 0 1 1 8.75 7.75A1 1 0 1 1 6.75 7.75Z" fill="currentColor" stroke="none"/>',
  Dribbble: '<path d="M2.75 12A9.25 9.25 0 1 1 21.25 12A9.25 9.25 0 1 1 2.75 12ZM8.6 3.4C11.8 7.4 14.4 12.6 15.4 20.6M2.8 11C8.5 11.2 14.9 9.6 18.7 5.6M5.7 18.7C8.8 13.4 14.5 11.4 21.2 13.1"/>',
  Behance: '<path d="M2.75 11.75H7.75A3.125 3.125 0 0 1 7.75 18H2.75V5.75H7.25A3 3 0 0 1 7.25 11.75M14 14.5H21.25A3.625 3.75 0 1 0 20.25 17M15.25 7L20.25 7"/>',
  Instagram: '<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.200 6.800v.010"/>',
  GitHub: '<path d="M9 21V15.4C6 14.8 4.25 12.9 4.25 9.75C4.25 8.4 4.7 7.2 5.5 6.25C5.2 5.2 5.25 4 5.6 3C7 3.1 8.2 3.7 9.25 4.5C11 4.1 13 4.1 14.75 4.5C15.8 3.7 17 3.1 18.4 3C18.75 4 18.8 5.2 18.5 6.25C19.3 7.2 19.75 8.4 19.75 9.75C19.75 12.9 18 14.8 15 15.4V21M8.6 18.55C5.75 19.25 5.25 16.5 3.5 16.25"/>',
};
const PAGES = {
  home: () => parts('home', [['hero', `
  <section class="hero"><div class="hp">
    <div class="stage" id="stage"><canvas aria-hidden="true"></canvas><h1 class="sr">${esc(D.site.name)}</h1></div><div class="sh">${D.site.showreel ? REEL : ''}</div>
    <div class="ttl"><div class="tp"><p class="av"><i></i>${esc(D.hero.availability)}</p></div><p class="big2">${D.hero.heroLines.map(esc).join(' <br>')}</p><div class="lt">${pill('mailto:' + D.links.email, "Let's talk", 'dark')}${pill(RESUME, 'Resume', 'white')}</div></div><div class="con">${D.links.social.map((l) => SOC[l.name] ? `<a class="ic1" href="${esc(l.href)}" target="_blank" rel="noopener" aria-label="${esc(l.name)}" title="${esc(l.name)}"><svg viewBox="2 2 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${SOC[l.name]}</svg></a>` : ext(l.href, l.name, 'sl')).join('')}</div>
  </div></section>
  `], ['', '<div class="ribbon">'], ['lead', `<section class="sec lead in2"><div>${((s) => H('p', s[0], 'big3') + (s[1] ? `<p class="rs2">${esc(s.slice(1).join(' '))}</p>` : '') + `<div class="inr">${D.show.home.numbers === false ? '' : cards2(D.hero.facts)}${D.site.showreel ? '<div class="vs" aria-hidden="true"></div>' : ''}</div>`)(D.hero.heroLead.split(/(?<=\.)\s+/))}</div></section>`], ['reel', `
  <section class="reel ix"><a class="rc" href="#work" aria-label="${esc(D.hero.workSectionCta)}"><h2 class="r1">${esc(D.site.workHeading)}</h2><span class="r2">${D.projects.length} projects</span></a><div class="dk" aria-hidden="true"><a class="rp" href="#work" tabindex="-1"><img alt="" decoding="async"></a></div></section>
`], ['work', `<section class="sec work"><div class="tiles all">${evenWork().map(tile).join('')}</div><div class="mid">${pill('#work', D.hero.workSectionCta, 'dark')}</div></section>`], ['', '</div>'], ['fly', `
  <section class="fly${D.look.fly === 'shapes' ? '' : ' path'}"><div class="pin"><canvas></canvas>${noRoom() && D.look.fly !== 'shapes' ? `<video class="imm" muted loop playsinline preload="none" data-later="/img/immersive.webp" data-src="/video/immersive.mp4" width="1280" height="720" aria-hidden="true"></video>` : ''}<h2 aria-label="${esc(D.hero.aboutTeaser.heading)}">${flyLines(D.hero.aboutTeaser.heading).map((t) => `<span aria-hidden="true">${t.split(' ').map((w) => `<b>${esc(w)}</b>`).join(' ')}</span>`).join('')}</h2></div></section>
`], ['about', `<section class="sec abt hm"><div class="ph">${pic(D.about.portrait, D.about.portraitAlt, 'sq').replace(' data-gl', '')}</div><div class="wd"><h2 class="sr">About me</h2>${((s) => `<p class="ld">${esc(s[0])}</p><div class="rs">${s.slice(1).map((x) => `<p>${esc(x)}</p>`).join('')}</div>`)(D.hero.aboutTeaser.body.split(/(?<=\.)\s+/))}${pill('#about', D.hero.aboutTeaser.cta, 'dark')}</div></section>
`], ['roles', roles() + '</section>'], ['tools', `<section class="sec tools"><div class="hd">${H('h2', D.site.toolsHeading)}<div class="tabs2" role="group" aria-label="${esc(D.site.toolsHeading)}">${['All', ...D.tools.map((t) => t.name)].map((n, i) => `<button type="button" aria-pressed="${!i}" data-g="${i - 1}">${esc(n)}</button>`).join('')}</div></div>
    <div class="pile" id="pile" style="--n:${D.tools.reduce((n, g) => n + g.tools.length, 0)}"><canvas aria-hidden="true"></canvas><ul>${D.tools.flatMap((g, i) => g.tools.map((t) => `<li data-g="${i}">${esc(t)}</li>`)).join('')}</ul></div></section>
`], ['quotes', `${D.quotes.length ? `<section class="says"><div class="sec">${H('h2', D.site.quotesHeading)}</div><div class="row" tabindex="0" aria-label="${esc(D.site.quotesHeading)}">${D.quotes.map((q, i) => `<figure data-q="${i}" data-c="${i && i === D.quotes.length - 1 && i % 3 === 0 ? 1 : i % 3}"><b class="pk">${esc(q.name)}</b><i class="dt"></i><blockquote>${esc(q.quote)}</blockquote><figcaption>${face(q)}</figcaption></figure>`).join('')}</div>${arrows('testimonial')}</section>` : ''}`]]),

  404: lostHtml,
  work: () => parts('work', [['top', `<section class="sec top1">${H('h1', 'Work', 'huge')}<p class="big3 i">${esc(D.site.workIntro)}</p></section>`], ['work', `
    <section class="sec work"><div class="tabs2 stick" role="group" aria-label="Filter">${[['', 'All'], ...D.groups.map((g) => [g.id, g.title]), ['books', 'Books']].map(([id, t]) => `<button type="button" aria-pressed="${id === kind}" data-f="${id}">${esc(t)}<sup>${id === 'books' ? ORDER.length + !!D.book : id ? D.projects.filter((p) => p.group === id).length : D.projects.length + ORDER.length + !!D.book}</sup></button>`).join('')}</div><div class="tiles all"${kind === 'books' ? ' hidden' : ''}>${D.projects.map((p) => kind && p.group !== kind ? tile(p).replace('<a ', '<a hidden ') : tile(p)).join('')}</div><div class="wbk"${kind && kind !== 'books' ? ' hidden' : ''}>${H('h2', 'Books & writing').replace('<h2', `<h2${kind ? ' hidden' : ''}`)}${D.book ? personal(D.book, { esc, L }) : ''}<div class="tiles all bks">${ORDER.map((k) => tile(k === 'atomic' ? { ...bookItem(k), img: 'book-atomic-wide.webp' } : bookItem(k))).join('')}</div></div></section>`]]),

  about: () => { const a = D.about; return parts('about', [['top', `<section class="sec top1">${H('h1', a.headline, 'huge')}</section>`], ['story', `
    <section class="sec abt hm pg"><div class="ph">${pic(a.portrait, a.portraitAlt, 'sq').replace(' data-gl', '')}</div><div class="wd">${((s) => `<p class="ld">${esc(s[0])}</p><div class="p4">${a.points.map((x) => `<div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join('')}</div>`)(a.intro[0].split(/(?<=\.)\s+/)) /* the same sizes and places as the About section of Home, 1 Jan 2027 06:18 */}<div class="cta">${pill('mailto:' + D.links.email, "Let's talk", 'dark')}${pill(RESUME, 'Resume')}</div></div></section>`], ['say', `<section class="sec say">${H('p', a.statement, 'huge')}</section>`], ['jobs', jobs()], ['award', award()], ['services', list(H('h2', 'What I can do for you'), D.services, esc)], ['book', ''], ['faq', faq()]]); },

  ...Object.fromEntries(ORDER.map((k) => [k, () => bookPage(k, { H, L, pill, pic })])),
  legal: () => text('Legal notice', D.legal), privacy: () => text('Privacy policy', D.privacy).replace(/<\/section>$/, `<article id="lgl"><h2 class="h3">Legal notice</h2><div><p>Who runs this site, and how its content may be used.</p><a class="lnk" href="#legal"><span>Read the legal notice</span>${AR}</a></div></article></section>`),
  versions: () => `<section class="sec top1">${H('h1', 'Versions', 'huge')}<p class="big3 i">How this website looked over the years.</p></section><section class="sec work"><div class="tiles all">${VERS.map(([n, t, by]) => `<a class="tile" href="#old" data-v="${n}">${pic(`cover-${n}.webp`, 'Home page of the website, ' + t)}<span class="cp"><strong>${AR}<span>${t}</span></strong><span>${by}</span></span></a>`).join('')}</div></section>`,
};
const text = (t, a) => `<section class="sec top1">${H('h1', t, 'huge')}</section><section class="sec txt">${a.map((b) => `<article><h2 class="h3">${esc(b.title)}</h2><div>${b.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></article>`).join('')}</section>`;
const casePage = (c) => { const k = 'case:' + c.slug, img = (i) => (i?.img ? `<section class="sec">${pic(i.img, i.alt, 'full')}</section>` : ''); return parts(k, [['top', `<section class="sec top1 cs"><a class="lnk back" href="#work">${AR}<span>Back to work</span></a>${H('h1', c.title, 'huge')}${c.meta.length ? `<dl>${c.meta.map((m) => `<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('')}</dl>` : ''}</section>`],
  ...(c.own ? [['image', `<div class="lgc">${LOGO}</div>`]] : [['image', img(c.heroImage)],
  ['intro', `<section class="sec csi">${`<p class="big3">${esc(c.intro)}</p>`}<ul class="tagz">${c.outcomeTags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>`],
  ['story', (c.storySteps.length ? `<section class="sec story"><p class="s">${esc(c.storyTitle || '')}</p>${c.storySteps.map((s) => `<article><p class="tg">${esc(s.label)}</p><h2>${esc(s.heading)}</h2><p>${esc(s.body)}</p></article>`).join('')}</section>` : '') + img(c.storyImage)],
  ['outcome', (c.outcomeHeading || c.outcomeBody || c.facts?.length ? `<section class="sec story"><article><p class="tg">${esc(c.outcomeTitle || 'Reflection')}</p><h2>${esc(c.outcomeHeading)}</h2><p>${esc(c.outcomeBody)}</p>${facts(c.facts)}</article>${c.closingLine ? `<p class="huge">${esc(c.closingLine)}</p>` : ''}</section>` : '') + img(c.outcomeImage)]])]) + nextCase(c); };

/* the picture that stands for a page in the next page section */
const LINE = (d) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2">${d}</svg>`;
const ART = {
  laws: LINE([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${83 + (i % 4) * 62}" y="${59 + Math.floor(i / 4) * 62}" width="48" height="48" rx="8"${i === 6 ? ' fill="#fff"' : ''}/>`).join('')),
  atomic: LINE('<rect x="90" y="40" width="220" height="220" rx="16"/><rect x="118" y="96" width="164" height="136" rx="14"/><rect x="146" y="138" width="108" height="66" rx="12"/><circle cx="200" cy="171" r="16" fill="#fff"/>'),
  privacy: LINE('<path d="M110 90h180M110 125h180M110 160h180M110 195h110"/>'),
};
const cover = (r) => { const p = D.projects.find((x) => x.case === r), n = r === 'home' ? D.site.heroImage : r === 'about' ? D.about.portrait : r === 'work' ? byId[D.homeWork[0]].img : p?.img; return n ? `<img src="${L(n)}" alt="" loading="lazy" decoding="async">` : ART[r] || ART.privacy; };
const VERB = { LinkedIn: 'Connect', Dribbble: 'See shots', Behance: 'See projects', Instagram: 'Follow', GitHub: 'See code' };
const CONTRA = '<path d="M12 2.75C13.2 5.35 18.65 10.8 21.25 12C18.65 13.2 13.2 18.65 12 21.25C10.8 18.65 5.35 13.2 2.75 12C5.35 10.8 10.8 5.35 12 2.75ZM12 2.75L12 21.25M2.75 12L21.25 12"/>', MZL = '<path d="M3.1 8.8C5 7 7.5 5.9 9.2 5.9C10.8 5.9 11.1 7.2 10.1 8.8C8.8 10.9 5.5 14.5 3.8 17.4M5.6 14.6C8.5 11 11.6 8.1 13.9 8.1C15.5 8.1 15.6 9.3 14.7 10.8C13.6 12.6 12 14.6 10.7 16.8M12.2 14.5C14.6 11.6 17 9.5 18.7 9.5C20 9.5 20.2 10.6 19.4 12C18.2 14.1 16.3 16.2 16.3 17.5C16.3 18.8 17.7 18.9 19 18C19.9 17.4 20.6 16.7 21.1 15.9"/>', CUP = '<path d="M2.75 8.75L2.75 15.75A4.5 4.5 0 0 0 7.25 20.25L11.75 20.25A4.5 4.5 0 0 0 16.25 15.75L16.25 8.75ZM16.25 10.25H18A3.25 3.25 0 0 1 18 16.75H16.25M7.25 2.75L7.25 5.5M11.75 2.75L11.75 5.5"/>';
const foot = (next, label) => `<footer id="foot"><div class="ft"><i class="glow" aria-hidden="true"></i><div class="hey"><h2 class="sr">${esc(D.site.footerHeading)}</h2><canvas aria-hidden="true"></canvas></div>
  <div class="fm"><button class="mail" type="button" aria-label="Copy email address ${D.links.email}">${D.links.email}<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.75 11.75A3 3 0 0 1 11.75 8.75L18.25 8.75A3 3 0 0 1 21.25 11.75L21.25 18.25A3 3 0 0 1 18.25 21.25L11.75 21.25A3 3 0 0 1 8.75 18.25ZM5.5 15.25A2.75 2.75 0 0 1 2.75 12.5L2.75 5.75A3 3 0 0 1 5.75 2.75L12.5 2.75A2.75 2.75 0 0 1 15.25 5.5"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.75 12.75L9.25 18.25L20.25 6.25"/></svg><em aria-live="polite">Copy</em></span></button>
  <ul class="ics">${[...D.links.social.map((l) => [l.name, l.href, SOC[l.name]]), D.links.contra && ['Contra', D.links.contra, CONTRA], ['Nominated on Muzli', MUZLI, MZL], coffee && [coffee.name, coffee.href, CUP]].filter((l) => l && l[2]).map(([n, h, p]) => `<li><a href="${esc(h)}" target="_blank" rel="noopener" aria-label="${esc(n)}" title="${esc(n)}"><svg viewBox="2 2 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg></a></li>`).join('')}</ul>
  <ul class="lg2"><li>© ${new Date().getFullYear()} ${esc(D.site.name)}</li><li><a href="#versions">Versions</a></li><li><a href="#privacy">Privacy policy</a></li></ul></div><p class="dsk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.75 6.75A3 3 0 0 1 4.75 3.75L19.25 3.75A3 3 0 0 1 22.25 6.75L22.25 14.25A3 3 0 0 1 19.25 17.25L4.75 17.25A3 3 0 0 1 1.75 14.25ZM12 17.25L12 21.25M7.75 21.25L16.25 21.25"/></svg>Best viewed on desktop for the full experience.</p></div></footer>`;

/* ---------- scroll ---------- */
let room = null, byWheel = false, cur = 0, goal = 0, vel = 0, maxY = 0, gliding = false, layer, stops = [], here = '', busy = false;
/** 12 columns with 24px between them (n of them are `span(n)` wide), 8 point steps for heights: picks the sizes and puts the first letter of each heading exactly on its line. */
let col = 0; const span = (n) => col * n + 24 * (n - 1);
const grid = () => {
  const W = document.documentElement.clientWidth, big = W > 820, u = big ? Math.floor((W - 32) / 29 / 8) * 8 : 24, r = document.documentElement.style, c = big ? Math.floor((W - 48 - 11 * 24) / 12) : 0, wide = big ? c * 12 + 11 * 24 : Math.floor((W - 24) / u) * u;
  r.setProperty('--u', u + 'px'); r.setProperty('--pad', Math.floor((W - wide) / 2) + 'px'); if (big) r.setProperty('--c', c + 'px'); r.setProperty('--hpad', Math.floor((W - wide) / 2) + 'px'); col = c; return u;
};
const ink = document.createElement('canvas').getContext('2d');
/* the free space left of each letter in Chambal Sans 500, in em, read from the font itself: browsers report it differently (Chrome on a Mac is exact, others round) */
const LSB = {"A":0.0078,"B":0.058,"C":0.0314,"D":0.058,"E":0.058,"F":0.058,"G":0.0314,"H":0.058,"I":0.058,"J":0.0194,"K":0.058,"L":0.058,"M":0.058,"N":0.058,"O":0.0314,"P":0.058,"Q":0.0314,"R":0.058,"S":0.0276,"T":0.0194,"U":0.0544,"V":0.0078,"W":0.0078,"X":0.0078,"Y":0.0078,"Z":0.025,"a":0.0228,"b":0.05,"c":0.0266,"d":0.0266,"e":0.0266,"f":0.0118,"g":0.0266,"h":0.05,"i":0.05,"j":-0.0186,"k":0.05,"l":0.05,"m":0.05,"n":0.05,"o":0.0266,"p":0.05,"q":0.0266,"r":0.05,"s":0.0228,"t":0.0118,"u":0.0462,"v":0.0078,"w":0.0078,"x":0.0078,"y":0.0078,"z":0.0212,"0":0.0314,"1":0.0444,"2":0.025,"3":0.025,"4":0.0194,"5":0.025,"6":0.0314,"7":0.0194,"8":0.0314,"9":0.0296,"&":0.0314};
const snap = () => {
  const u = grid();
  $$('.hero,.reel,.fly').forEach((e) => { e.style.height = ''; e.style.height = Math.round(e.offsetHeight / u) * u + 'px'; });
  $$('.hero .big2,.top1 .huge,.guide .big,.say .huge,h2[data-w],.big3[data-w],body.phone .fly h2,.tm-page h2,.cv h3,.abt .ld').forEach((e) => { /* 1 Jan 2027 07:45: measured at 1000px (at the real size the browser rounds to whole pixels), and every line of a long title for itself: the first by its indent, the next ones by the margin */
    const c = getComputedStyle(e), fs = parseFloat(c.fontSize); ink.font = `${c.fontWeight} 1000px ${c.fontFamily}`; const own = /^"?Chambal Sans/.test(c.fontFamily), off = (ch) => own && ch in LSB ? -LSB[ch] * fs : ink.measureText(ch).actualBoundingBoxLeft * fs / 1000;
    e.style.textIndent = ''; const ws = $$('.w', e); ws.forEach((x) => { x.style.marginLeft = ''; }); const w = document.createTreeWalker(e, 4), q = document.createRange(); let n, f = null, y = 0, s = null;
    while (!s && (n = w.nextNode())) { if (n.parentElement.closest('.sr')) continue; for (let i = 0; i < n.data.length; i++) { if (/\s/.test(n.data[i])) continue; q.setStart(n, i); q.setEnd(n, i + 1); const r = q.getBoundingClientRect(); if (!r.width) continue; if (!f) { f = n.data[i]; y = r.top + r.height * .6; } else if (r.top > y) { s = n.data[i]; break; } } }
    if (!f) return; if (ws.length) { e.style.setProperty('margin-left', off(f).toFixed(2) + 'px', 'important'); let last = ws[0].getBoundingClientRect().top; ws.forEach((x) => { const t = x.getBoundingClientRect().top; if (t > last + fs * .5) { last = t; x.style.marginLeft = ((parseFloat(getComputedStyle(x).marginLeft) || 0) + off(x.textContent.trim()[0]) - off(f)).toFixed(2) + 'px'; } }); return; }
    const m = off(s || f); e.style.setProperty('margin-left', m.toFixed(2) + 'px', 'important'); if (s) e.style.textIndent = (off(f) - m).toFixed(2) + 'px'; });
};
/** Phones: big lines fill the width. The type grows until one more pixel would need another line. */
let fitW = 0; const fit = () => {
  const W = innerWidth, all = $$('.reel .r1,.say .huge'); if (W > 0 /* 30 Dec 16:20: phones use the common heading size too */) { if (fitW) all.forEach((e) => { e.style.removeProperty('font-size'); e.style.removeProperty('margin-left'); delete e.dataset.fit; }); fitW = 0; return; }
  all.forEach((e) => {
    if (e.dataset.fit === String(W) || document.fonts.status !== 'loaded') return; e.dataset.fit = W; e.style.removeProperty('font-size'); let s = parseFloat(getComputedStyle(e).fontSize); const set = (v) => e.style.setProperty('font-size', v + 'px', 'important'), rows = () => new Set($$('.w', e).map((w) => w.offsetTop)).size, most = W - 2 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')), n = rows();
    if (!n) { /* no words to wrap: ink runs exactly from the left to the right inset */
      const t = e.textContent.trim(), q = document.createRange(), a = t[0], z = t[t.length - 1]; set(100); q.selectNodeContents(e); ink.font = `500 100px ${GL.HEAD}`; const l = -ink.measureText(a).actualBoundingBoxLeft, m = ink.measureText(z), wide = q.getBoundingClientRect().width - parseFloat(getComputedStyle(e).letterSpacing) - l - (m.width - m.actualBoundingBoxRight), px = 100 * (most - 32) / wide;
      set(px); e.style.setProperty('margin-left', -l * px / 100 + 'px', 'important'); return; }
    while (s < 120) { set(s + 1); if (rows() > n) break; s++; } set(s);
  }); fitW = W;
};
/** Testimonials: how many lines fit into the fixed card; what is longer ends with a button that opens the whole text. */
const trim = (list = $$('.row figure')) => list.forEach((f) => {
  const q = $('blockquote', f), c = $('figcaption', f), n = $('.pk', f), d = $('.dt', f), s = getComputedStyle(q), lh = parseFloat(s.lineHeight), pad = parseFloat(getComputedStyle(f).paddingTop) * 2;
  const room = f.clientHeight - pad - n.offsetHeight - (d ? d.offsetHeight + parseFloat(getComputedStyle(d).marginTop) : 0) - parseFloat(s.marginTop) - c.offsetHeight - 16, all = Math.floor(room / lh); let more = $('.more', f);
  q.style.setProperty('--n', 99); const long = Math.round(q.scrollHeight / lh) > all; q.style.setProperty('--n', Math.max(1, long ? Math.floor((room - 48) / lh) : all));
  if (long && !more) { more = document.createElement('button'); more.type = 'button'; more.className = 'more'; more.textContent = 'Read more'; if (f.ariaHidden === 'true') more.tabIndex = -1; q.after(more); } else if (!long) more?.remove();
});
let trimW = 0;
const measure = () => { grid(); if (trimW !== innerWidth) { trimW = innerWidth; trim(); } fit(); snap(); maxY = document.documentElement.scrollHeight - innerHeight; layer?.measure(); marks.forEach((m) => { m.lay?.(); const r = m.el.getBoundingClientRect(); m.top = r.top + scrollY; m.h = r.height; }); driftLay(); };
/** Parallax: what comes up from the lower edge is a little further away and catches up on its way; from the middle of the window on everything stands exactly on its lines. Cards side by side come one after another. */
let drifts = [];
const driftSet = () => { drifts = calm || innerWidth < 821 ? [] : [['.exp .fan'], ['.says .row'], ['.tog .dys'], ['.tog .dyf', 1], ['.cv ol>li'], ['.sl ul>li', 'x'], ['.story article'], ['.faq details'], ['.nxc']].flatMap(([q, k = 0]) => $$(q).map((el) => ({ el, a: 84 + 34 * (k === 'x' ? [...el.parentElement.children].indexOf(el) % 4 : k), v: 0 }))); };
const driftLay = () => { const y = scrollY; for (const d of drifts) d.top = d.el.getBoundingClientRect().top + y - d.v; };
const drift = (y) => { const H = innerHeight; for (const d of drifts) { const k = clamp((d.top - y - H * .58) / (H * .42)), v = Math.round(d.a * k * k * 10) / 10; if (v !== d.v) { d.v = v; d.el.style.translate = v ? `0 ${v}px` : ''; } } };
let mt; const soon = () => { clearTimeout(mt); mt = setTimeout(measure, 60); };
/* The picture before "Selected work" is bent while it opens. Nobody may come to rest in between:
   the wheel is never held back; only when a scroll runs out inside this stretch it glides on by itself. */
const LOW = 88; /* phones: the menu bar at the bottom covers this much */
let rush = 0, halt = 0, dir = 1, still = 0, held = false, wheel = 0, pace = 0, restTo = 0, restUp = 0, restEnd = 0 /* until then the page rests at the open book */;
/* 31 Dec 23:26, the user: ONE scroll opens the film in the hero to its full size, one back closes it */
const filmAt = () => { const h = $('.hero .sh') && $('.hero'); if (!h || calm || innerWidth < 821) return null; return [h.offsetTop, h.offsetTop + (h.offsetHeight - innerHeight) * .77]; };
/* 1 Jan 2027 02:34, the user: the next scroll lays the film down in the introduction, beside the two numbers; from its full size to there */
let dk = null, dkAt = -1e9, dkKey = '';
const dockAt = () => {
  const h = $('.hero .sh') && $('.hero'), s = $('.vs'); if (!h || !s || innerWidth < 821) return null; const k = innerWidth + 'x' + innerHeight, now = performance.now(); if (dk && k === dkKey && now - dkAt < 400) return dk;
  const r = s.closest('.in2>div').getBoundingClientRect(), H = innerHeight; dkKey = k; dkAt = now; return dk = [h.offsetTop + (h.offsetHeight - H) * .77, Math.round(r.top + scrollY - Math.max(Math.min(72, H - r.height - 24), (H - r.height) / 2))];
};
const bend = () => {
  const f = filmAt(); if (f && scrollY <= f[1] + 2) return f; /* 1 Jan 2027 04:48, the user: the scroll stuck between the film and the two numbers. That way is free now: the film follows the scroll, nothing takes it over or holds it (before: a leap to dockAt() with a rest) */
  const m = marks.find((x) => x.el.matches('.reel')); if (!m || calm) return null; const H = innerHeight;
  if (innerWidth > 820) return null;
  const r = $('.rc', m.el).getBoundingClientRect(), t = r.top + scrollY; return [t + r.height + LOW - H, t + (r.height - H) / 2];
};

const rushTo = (z, end = 0) => { rush = dir; halt = end; const y = Math.round(dir > 0 ? z[1] : z[0]); if (touch) scrollTo({ top: y, behavior: 'smooth' }); else { cur = scrollY; goal = clamp(y, 0, maxY); gliding = true; } };
/* 1 Jan 2027 07:07, the user: ONE scroll takes the film from its full size down to its place beside the two numbers, in one smooth move; one scroll back takes it up again. Nothing is held afterwards: only the run-out of the same turn is not counted (at most half a second), a new turn is free at once */
let lay = null, gest = 0, gestAt = 0, gestV = 0, layG = -1, layEnd = 0, openG = -1, openAt = 0;
const turn = (d) => { const now = performance.now(), v = Math.abs(d); if (now - wheel > 140 || (now - gestAt > 250 && v > gestV * 1.4 + 10)) { gest++; gestAt = now; gestV = v; } else gestV += (v - gestV) * .35; };
const layTo = (y1, slow = 1) => { const y0 = scrollY, d = Math.abs(y1 - y0); rush = halt = 0; restTo = restUp = 0; pace = 0; cur = y0; goal = y1; gliding = true; layG = gest; lay = { a: y0, b: y1, t: 0, d: (.6 + .65 * Math.min(1, d / innerHeight)) * slow, add: 0 }; };
/* the prints above the rows of work: one scroll brings them into the window, the next one deals them out (GL.PageLayer.run) */
let pileG = -1, pileAt = 0; const pileAtY = () => (calm || touch || innerWidth < 821 || here !== 'home' ? null : layer?.run?.() || null);
const inside = (z, y) => z && y > z[0] + 2 && y < z[1] - 2;
['pointerdown', 'touchstart'].forEach((k) => addEventListener(k, () => { held = true; rush = 0; if (lay) { lay = null; gliding = false; } }, { passive: true, capture: true }));
['pointerup', 'touchend', 'touchcancel'].forEach((k) => addEventListener(k, (e) => { held = !!e.touches?.length; still = 0; }, { passive: true, capture: true }));
/* a mouse click leaves no focus ring on the menu; the keyboard still shows it */
addEventListener('click', (e) => { if (e.detail && e.target.closest?.('#logo,#snd,#ins,#links a')) document.activeElement?.blur(); });
addEventListener('pointercancel', (e) => { if (e.pointerType === 'mouse') held = false; }, true);
const go = (y) => { byWheel = false; rush = 0; goal = clamp(y, 0, maxY); if (calm) { cur = goal; scrollTo(0, cur); } else gliding = true; };
window.__scrollTo = (y) => { measure(); if (touch) scrollTo({ top: y, behavior: 'smooth' }); else go(y); }; window.__refresh = soon; window.__hold = (on) => { body.classList.toggle('lock', on); if (on) { gliding = false; rush = halt = 0; cur = goal = scrollY; } }; /* a list or the calendar is open: the page stands still */
/* 29 Dec 18:53, the user: three quick turns of the wheel flew over the section with the name on the walls. The run of a fast wheel now ends at its door, and inside, the page is never further ahead than the picture has come; from the other end the same. */
const gate = (g, d) => {
  const m = calm || body.classList.contains('phone') ? null : marks.find((x) => x.fly && x.el.matches('.path')); if (!m) return g;
  const H = innerHeight, top = m.top, len = m.h - H, end = top + len, lead = H * .3, s = room?.v.open && !room.v.far ? room.v.s / END : -1;
  if (d > 0 && cur < end - 2 && g > top) { if (cur < top - H * .4) return top; g = Math.min(g, cur + lead, end); if (s >= 0) g = Math.min(g, Math.max(cur, top + (s + .08) * len)); }
  if (d < 0 && cur > top + 2 && g < end) { if (cur > end + H * .4) return end; g = Math.max(g, cur - lead, top); if (s >= 0) g = Math.max(g, Math.min(cur, top + (s - .08) * len)); }
  return g;
};
addEventListener('wheel', (e) => {
  if (e.ctrlKey || $('#show').open || $('#dash')?.open) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (e.target.closest?.('#menu,pre')) return;
  let d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
  if (touch || calm) return;
  /* inside the tunnel section the wheel counts half and no single turn carries far: one goes through it slowly, down as well as up, and at its ends the page scrolls as ever */
  { const r = document.querySelector('.fly.path')?.getBoundingClientRect(); if (r && r.top < innerHeight * .4 && r.bottom > innerHeight * .6) d = Math.max(-110, Math.min(110, d * .5)); }
  e.preventDefault(); if (body.classList.contains('lock')) return;
  if (d > 0 && performance.now() < restTo) { turn(d); wheel = performance.now(); return; } if (d < 0) restTo = 0;
  if (!d) return; turn(d); wheel = performance.now(); byWheel = true; way = Math.sign(d);
  if (lay && gliding && goal === lay.b && Math.sign(d) === Math.sign(lay.b - lay.a)) { if (gest !== layG && lay.t > .5) lay.add += d * .6; return; }
  if (gest === layG && !lay && wheel - layEnd < 500) return;
  if (d < 0 && performance.now() < restUp) return; if (d > 0) restUp = 0;
  { const y = scrollY, one = filmAt(), z = [one].find((q) => q && (d > 0 ? y < q[1] - 14 && y >= q[0] - 14 : y > q[0] + 14 && y <= q[1] + 14)); if (z && !(rush && gliding && Math.sign(d) === rush)) { dir = Math.sign(d); rushTo(z, d > 0 ? Math.round(z[1]) : 0); openG = gest; openAt = wheel; if (d > 0) restTo = performance.now() + 900; /* the run-out of a trackpad does not carry past it */ return; } }
  if (rush && halt && gliding && Math.abs(halt - cur) < 40) { rush = halt = 0; goal = cur; } /* as good as there: the next turn of the wheel is free at once */
  { const y = scrollY, z = rush && gliding ? null : dockAt(); if (z && z[1] > z[0] + 60 && (d > 0 ? y >= z[0] - 14 && y < z[1] - 14 : y > z[0] + 14 && y <= z[1] + 14)) { if (d > 0 && gest === openG && wheel - openAt < 1800) return; /* the turn that opened the film does not lay it down, too */ dir = Math.sign(d); layTo(d > 0 ? z[1] : Math.round(z[0])); return; } }
  if (rush && gliding && Math.sign(d) === rush) { goal = halt ? (d > 0 ? Math.min(goal + d * .6, halt) : Math.max(goal + d * .6, halt)) : clamp(goal + d * .6, 0, maxY); return; } /* already on its way: the wheel only adds to it */
  { const y = scrollY, z = pileAtY(); if (z) {
    if (d > 0 && y < z[0] - 14 && (gliding ? goal : y) + d >= z[0]) { rush = halt = 0; if (!gliding) cur = y; goal = z[0]; gliding = true; pileG = gest; pileAt = wheel; return; } /* it comes to rest where all four are seen */
    if (d > 0 ? y >= z[0] - 14 && y < z[1] - 14 : y > z[0] + 14 && y <= z[1] + 14) { if (d > 0 && gest === pileG && wheel - pileAt < 1100) return; dir = Math.sign(d); layTo(d > 0 ? Math.min(z[1], maxY) : z[0], 1.3); return; }
  } }
  rush = halt = 0; if (!gliding) cur = goal = scrollY; goal = gate(clamp(goal + d, 0, maxY), d); gliding = true;
}, { passive: false });
const clear = () => {}; /* 28 Dec 03:58, user: nothing is cleared away round the corner name any more (it looked like a box behind it); the name inverts over whatever lies under it. Before: under($('.brand'), root) */
let look = 0; function menuTone(now) {
  if (now - look < 90) return; look = now; const low = innerWidth > 820 ? 44 : innerHeight - 44; body.classList.toggle('nmw', darkAt($('.brand').firstElementChild.getBoundingClientRect())); /* the menu's glass is dark over dark things */ { const r = (innerWidth > 820 ? $('#dock') ?? $('#top') : $$('#burger').find((e) => e.offsetWidth) ?? $('#dock')).getBoundingClientRect(), at = (x) => darkAt({ left: x, top: r.top, bottom: r.bottom }); body.classList.toggle('mnd', [r.left + 4, (r.left + r.right) / 2 - 26, r.right - 56].filter(at).length > 1); } { const mb = $('#mzb')?.getBoundingClientRect(); if (mb) body.classList.toggle('mzs', !(($('.hero')?.getBoundingClientRect().bottom ?? 0) > mb.bottom)), body.classList.toggle('mzi', ['.ft', '.pile', '.hero .sh'].some((q) => { const r = $(q)?.getBoundingClientRect(); return !!r && r.top < mb.bottom - 24 && r.bottom > mb.top + 24 && r.left < mb.right - 12; })); } { const r = $('.fly')?.getBoundingClientRect(); body.classList.toggle('infly', !!r && r.bottom > 60 && r.bottom < innerHeight + 60); } body.classList.toggle('onft', ($('.ft')?.getBoundingClientRect().top ?? 1e6) < 20); body.classList.toggle('menu-dark', ['.ft', '.pile'].some((q) => { const r = $(q)?.getBoundingClientRect(); return !!r && r.top < low && r.bottom > low; }));
  { const r = $('.brand').firstElementChild.getBoundingClientRect(); body.classList.toggle('under1', wordsAt(r.left, r.top - 14, r.left + 150, r.top + 58) || (innerWidth > 820 && $$('.pic,.says figure,.exp .xc,.sl li,.pile,.tome,.hero .sh').some((e) => { const p = e.getBoundingClientRect(); return p.width && p.left < r.left + 130 && p.right > r.left && p.top < r.top + 44 && p.bottom > r.top - 6; }) /* nor over pictures and cards, 1 Jan 2027 */) || (innerWidth < 700 && ['.hero .sh', 'video.imm', '.reel .rc'].some((q) => { const p = $(q)?.getBoundingClientRect(); return !!p && p.top < r.top + 48 && p.bottom > r.top; }))); } /* words pass under the corner name: it goes, and comes back on free ground (30 Dec, the user) */
  /* phones: near the end of the page the showreel button makes room for the words */
  const f = innerWidth < 821 && out && $('.tog')?.getBoundingClientRect(), away = !!f && f.top < innerHeight - 170; tag1.classList.toggle('away', away); tag1.inert = !out || away;
}
if (fine) addEventListener('pointermove', (e) => body.classList.toggle('nb', e.clientY < 110), { passive: true });
/* The section one enters through the stone never stays half way: whoever lets go of the scrolling is carried on in the direction of the last scroll, down to the stone at its end or up to the stone at its beginning, and rests there. Whoever scrolls takes over at once; holding the mouse button or a finger on the glass stops it. */
/* the scroll of the section with the name on the walls: from the stone through the rooms to the stone (js/wall.js); its height, 879lvh, keeps the pace it had with 1060lvh and the last room */
const stay = (p) => p * END;
const FILM = 39; /* seconds from its start to its end */ let reelAt = 0, rolling = 0, handAt = 0, way = 1, finger = false;
addEventListener('touchstart', () => { finger = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach((n) => addEventListener(n, (e) => { finger = e.touches.length > 0; handAt = performance.now(); }, { passive: true }));
function autoplay(now, dt) {
  const m = calm || body.classList.contains('phone') ? null : marks.find((x) => x.fly && x.el.matches('.path')), H = innerHeight, y = scrollY, len = m ? m.h - H : 1, p = m ? (y - m.top) / len : -1;
  if (Math.abs(y - reelAt) > 2 && !gliding) { handAt = now; way = Math.sign(y - reelAt); } /* moved by hand: scroll bar, keys, a finger */
  if (!m || gliding || held || finger || body.classList.contains('lock') || $('#show').open || (way > 0 ? p < -.07 || p > .9995 : p < .0005 || p > 1.02) || now - Math.max(wheel, handAt) < 600) { rolling = 0; reelAt = y; return; }
  rolling = Math.min(1, rolling + dt * 1.2); reelAt = clamp(reelAt + way * len / FILM * dt * rolling, way > 0 ? 0 : m.top, way > 0 ? m.top + len : maxY); scrollTo(0, reelAt);
}
/* 1 Jan 2027 04:47, the user: a way past the section with the name on the walls. One button, only while one is inside: going down it stands below and leads to the next section, going up it stands above and leads to the one before. The page is covered for a moment, the room is a stone again at once */
const skp = document.createElement('button'), veil1 = document.createElement('div'); skp.id = 'skp'; skp.type = 'button'; skp.innerHTML = '<span>Skip</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.75L12 19M18.75 13.5L12 20.25L5.25 13.5"/></svg>'; veil1.id = 'skv'; veil1.setAttribute('aria-hidden', 'true'); body.append(skp, veil1);
let skIn = null, skWay = 0, skOn = null, skBusy = false;
function skipTone(y) {
  const in1 = !!room && here === 'home' && !skBusy && room.v.s > .03 && room.v.open && y >= room.top - 4 && y <= room.end + 4; skIn = in1 ? skIn || { g: gest, y } : null; /* 1 Jan 2027 07:32: it comes with the second scroll in here, no clock; half a window of way counts as that, too (one long stroke, keys, the bar) */ const on = in1 && (gest > skIn.g || Math.abs(y - skIn.y) > innerHeight * .5), w = dir < 0 ? -1 : 1;
  if (on !== skOn) { skOn = on; skp.classList.toggle('on', on); }
  if (w !== skWay) { skWay = w; skp.classList.toggle('up', w < 0); skp.setAttribute('aria-label', w < 0 ? 'Skip up to the section before' : 'Skip down to the next section'); }
}
skp.addEventListener('click', async () => {
  const f = $('.fly'), w = skWay; if (!f || !room || skBusy) return; skBusy = true; sound.click(); const key = document.activeElement === skp; veil1.classList.add('on'); await new Promise((y) => setTimeout(y, calm ? 20 : 280));
  if (room && f.isConnected) {
    const n = w > 0 ? f.nextElementSibling : f.previousElementSibling, b = n?.getBoundingClientRect(), v = room.v, h = n && (n.querySelector('.hd') || n), to = Math.round(clamp(!n ? (w > 0 ? room.end : room.top) : w > 0 ? h.getBoundingClientRect().top + scrollY - 120 : b.bottom + scrollY - innerHeight, 0, maxY));
    v.p = v.s = stay(w > 0 ? 1 : 0); v.open = false; v.force = true; gliding = false; rush = halt = 0; pace = 0; way = dir = w; cur = goal = reelAt = oldY = to; wheel = handAt = performance.now(); scrollTo({ top: to, behavior: 'instant' }); if (key) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  await new Promise((y) => setTimeout(y, calm ? 20 : 140)); veil1.classList.remove('on'); skBusy = false;
});
/* ---------- one loop for everything ---------- */
let marks = [], old = performance.now(), oldY = 0;
function frame(now) {
  if ($('#dash')?.open) { old = now; requestAnimationFrame(frame); return; } /* nothing is drawn behind the dashboard */
  const dt = Math.min(.1, (now - old) / 1000) || .016, t = now / 1000; old = now;
  if (gliding && !rush && now - wheel > 90 && Math.abs(goal - cur) < 90) { const z = bend(); if (inside(z, goal)) rushTo(z); }
  if (lay && (!gliding || rush || goal !== lay.b)) lay = null;
  if (lay) { const l = lay; l.t = Math.min(1, l.t + Math.min(dt, .05) / l.d); cur = l.a + (l.b - l.a) * (.5 - .5 * Math.cos(Math.PI * l.t)); scrollTo(0, cur); if (l.t >= 1) { lay = null; layEnd = now; pace = 0; cur = l.b; goal = clamp(l.b + l.add, 0, maxY); gliding = Math.abs(goal - cur) > 1; } }
  else if (gliding) { const v = (goal - cur) * (1 - Math.exp(-dt * (rush ? 3.4 : 5.6))); pace += (v - pace) * (1 - Math.exp(-dt * (rush ? 16 : 20))); /* a turn of the wheel starts softly, too */ cur += pace; if (Math.abs(goal - cur) < .4) { cur = goal; gliding = false; rush = halt = 0; pace = 0; } scrollTo(0, cur); }
  autoplay(now, dt);
  /* while the tunnel is open the page stays inside its section, whatever moves it (wheel, keys, scroll bar): at either end it waits the moment the tunnel needs to close into the stone, then it goes on. So the stone is never left behind */
  if (room && room.v.open && !calm && !room.v.far) { const y0 = scrollY; if (oldY >= room.top - 2 && oldY <= room.end + 2 && (y0 < room.top || y0 > room.end)) { const to = clamp(y0, room.top, room.end); cur = to; pace = 0; if (gliding) { if (byWheel) goal = clamp(goal, to - innerHeight * .4, to + innerHeight * .4); } /* a click in the menu still arrives where it leads, only after the stone has closed */ else goal = to; scrollTo(0, to); } }
  const y = scrollY; vel = (y - oldY) * (.0166 / dt);
  if (Math.abs(y - oldY) > .5) { dir = Math.sign(y - oldY); still = 0; } else if (!gliding && !held && !body.classList.contains('lock') && (still += dt) > .12) { still = 0; const z = bend(); if (inside(z, y)) rushTo(z); }
  oldY = y; drift(y); skipTone(y);
  let depth = 0;
  for (const m of marks) { const p = (y - m.top + innerHeight) / (m.h + innerHeight); if (p > -.2 && p < 1.2) { const v = m.fn(clamp((y - m.top) / Math.max(1, m.h - innerHeight)), y - m.top, m); if (m.fly) depth = v; } }
  GL.tick(dt, t); layer?.update(dt, vel);
  clear(); menuTone(now); tag(dt); heroStep(dt); aurora.draw(dt, t);
  sound.scroll(Math.abs(vel), depth); wave(t, dt);
  body.classList.toggle('deep', depth > .01); body.classList.toggle('attop', y < 8 && here === 'home'); body.classList.toggle('dn', y > 500 && vel > 1 ? true : vel < -1 || y < 200 ? false : body.classList.contains('dn'));
  requestAnimationFrame(frame);
}
const sc = $('#snd canvas').getContext('2d'); let amp = 0;
function wave(t, dt) {
  amp += ((sound.live ? 1 : 0) - amp) * Math.min(1, dt * 5); sc.clearRect(0, 0, 88, 40); sc.beginPath();
  for (let x = 0; x <= 76; x += 2) { const e = Math.sin(x / 76 * Math.PI), y = 20 + Math.sin(x * .2 + t * 6) * 9 * e * amp; x ? sc.lineTo(x + 6, y) : sc.moveTo(6, y); } sc.lineWidth = 3.2; sc.lineCap = 'round'; sc.strokeStyle = '#111'; sc.stroke();
}

/* ---------- page set-up ---------- */
/** Links to pages get their real address, so they can be copied, opened in a new tab and found by search engines. */
const paths = (box) => { $$('a[href^="#"]', box).forEach((a) => { const r = a.getAttribute('href').slice(1); if (r && valid(r)) { a.dataset.go = r; a.setAttribute('href', pathOf(r)); } }); $$('a[href^="/"]:not([data-go]):not([target])', box).forEach((a) => { const r = routeAt(a.getAttribute('href')); if (r && valid(r)) a.dataset.go = r; }); };

/** Pictures far down the page: they are asked for about one screen before they are seen. */
const later = (box) => { const io = new IntersectionObserver((es) => es.forEach(({ target: t, isIntersecting }) => { if (!isIntersecting) return; io.unobserve(t); $$('[data-later]', t).forEach((e) => { e[e.matches('video') ? 'poster' : 'src'] = e.dataset.later; delete e.dataset.later; }); }), { rootMargin: '900px 0px' }); setTimeout(() => new Set($$('[data-later]', box).map((e) => e.closest('section') || e.parentElement)).forEach((t) => io.observe(t)), body.classList.contains('lock') ? 1600 : 0); return io; };
let unguide, seen;
let untalk = null, rock = null;
/* phones: no glass cube, and the section with the flying shapes is only its sentence */
const phone = matchMedia('(max-width:820px)'), flat = () => body.classList.toggle('phone', phone.matches); flat();
const noRoom = () => phone.matches || !GL.ready; /* phones and machines without a graphics chip see the immersive section as a film */ document.documentElement.classList.toggle('flat', !GL.ready);
phone.addEventListener('change', async () => { flat(); if (here) { await mount(here, scrollY); measure(); } });
/** Brings the parts this page needs, before it is built: the stone and the walls of names only on large screens, the ball of the 404 page only there (30 Dec: phones no longer load what they never show). */
async function need(route) {
  const all = [], get = (p, fn) => all.push(p.then(fn));
  if (GL.ready && !phone.matches && D.look.stone && !Rock) get(import('./rock.js'), (m) => { ({ Rock } = m); });
  if (route === 'home' && !noRoom()) { if (D.look.fly === 'shapes') { if (!Parts) get(import('./parts.js'), (m) => { ({ Parts } = m); }); } else if (!Path) get(import('./wall.js'), (m) => { ({ Path, LINES, HIGH, END } = m); }); }
  if (route === '404' && !Roll) get(import('./roll.js'), (m) => { ({ Roll, lostPage } = m); });
  if (all.length) await Promise.all(all); if (Rock && !rock && !phone.matches && D.look.stone) rock = new Rock();
}
async function mount(route, y = 0) {
  await need(route);
  here = route; rock?.route(route); if (out) { out = false; tag1.inert = true; tag1.classList.remove('on'); } marks = []; room = null; unguide?.(); unguide = null; untalk?.off(); untalk = null; unlab.splice(0).forEach((f) => f()); GL.clearViews(); layer?.clear(); seen?.disconnect();
  const c = D.cases[route], next = c ? c.nextSlug || 'work' : NEXT[route];
  root.innerHTML = `<div class="page p-${c ? 'case' : route}">${c ? casePage(c) : PAGES[route]()}</div>${route === '404' ? '' : together() + foot(next, c ? 'Next project' : 'Next page')}`; body.classList.toggle('nohf', route === '404'); /* the 404 page has no header and no footer */
  if (route !== '404') paths(root); document.title = titleOf(route, c); seenPage(route);
  naam();
  cur = goal = oldY = 0; gliding = false; scrollTo(0, 0);
  $$('#menu a[data-r],#dock a[data-r]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.r === route));
  await tries(root, () => sound.click()); const g = $('[data-guide]'); if (g) { const m = await import('../lib/guides.js?v=3'); unguide = m.mount(g, g.dataset.guide); await new Promise((r) => setTimeout(r, 60)); const off = steady(g), gone = unguide; unguide = () => { off(); gone?.(); }; }
  const st = $('#stage'); if (st) { heroName = new GL.Liquid($('canvas', st), st, D.site.name, { win: $('.hero .sh'), up: true, like: nameSize, paper: hexNum(D.look.bg) }); heroFilm(); }
  if ($('.hey')) greet(new GL.Liquid($('.hey canvas'), $('.ft'), D.site.footerHeading, { color: 0xffffff, paper: hexNum(D.look.ink), like: nameSize, words: true }));
  if (GL.ready) {
    if (!calm) { const keep = new Set(); $$('img[data-gl]').forEach((i) => { keep.add(i.getAttribute('src')); layer.add(i, i.getAttribute('src')); }); GL.freeTex(keep); }
    const pl = $('#pile'); if (pl) GL.physics().then(() => { if (!pl.isConnected) return; const p = new GL.Pile($('canvas', pl), pl, D.tools); pl.classList.add('gl'); press('.tools [data-g]', (b) => p.choose(+b.dataset.g)); });
  } else { document.documentElement.classList.add('flat'); press('.tools button', (b) => $$('#pile li').forEach((l) => { l.hidden = +b.dataset.g >= 0 && l.dataset.g !== b.dataset.g; })); }
  const stk = $('.stk'); if (stk) { const m = await import('./sticker.js'); unlab.push(m.mount(stk, root, sound, calm)); } { const io = later(root); unlab.push(() => io.disconnect()); } scenes(); extras(); driftSet(); if (!GL.ready) heroStep(0);
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-w],.tile,.says figure,.story article,.txt article').forEach((e) => seen.observe(e));
  $$('[data-w]').forEach((h) => $$('.w>span', h).forEach((w, i) => { w.style.transitionDelay = Math.min(i * 28, 700) + 'ms'; }));
  measure(); if (typeof y === 'string') { const t = $(y); y = t ? Math.round(t.getBoundingClientRect().top + scrollY - (innerWidth < 821 ? 88 : 112)) : 0; } if (y) { cur = goal = oldY = clamp(y, 0, maxY); scrollTo(0, cur); }
}
const still0 = () => document.documentElement.classList.contains('insp'); // while Inspect is on nothing drifts away
const unlab = [];
const press = (sel, fn) => $$(sel).filter((b) => b.tagName === 'BUTTON').forEach((b, _, all) => b.addEventListener('click', () => { all.forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b); }));

function scenes() {
  const reel = $('.reel');
  if (reel) {
    /* 1 Jan 2027 05:45: the first four projects lie here as loose prints; the scroll deals them into their places in the rows below (GL.PageLayer.deal). Without WebGL, on touch screens and phones there are only the rows */
    const dk = $('.dk', reel), box = $('.rp', dk), im = $('img', box), pl = (layer?.planes || []).filter((p) => p.img.closest('.sec.work')).slice(0, 4), go = pl.length === 4 && !touch; reel.classList.toggle('on', go);
    if (go) {
      pl.forEach((p, i) => { p.dk = i; }); layer.deck = dk; marks.push({ el: reel, fn: () => {} });
      dk.addEventListener('pointermove', () => { dk.style.cursor = layer.hot ? 'pointer' : ''; });
      dk.addEventListener('click', (e) => { const p = layer.hot, q = p?.at, b = dk.getBoundingClientRect(); if (e.target !== dk || !q) return; const a = p.img.closest('a'); box.setAttribute('href', a.getAttribute('href')); if (a.dataset.id) box.dataset.id = a.dataset.id; else delete box.dataset.id; if (a.dataset.go) box.dataset.go = a.dataset.go; im.src = p.url; Object.assign(box.style, { width: p.w * q.s + 'px', height: p.hh * q.s + 'px', left: q.x - b.left + 'px', top: q.y - b.top + 'px' }); requestAnimationFrame(() => box.click()); });
    }
  }
  /* services */
 $$('.sl').forEach((l) => listPlay(l, () => sound.tick()));
  const fly = $('.fly');
  /* phones: the section with the name on the walls as a silent film in its wide shape; it is loaded when it comes near and runs only while it is on the screen */
  const imm = $('video.imm'); if (imm) { imm.muted = true; const go = () => { if (!imm.src) imm.src = imm.dataset.src; imm.play().catch(() => {}); }, near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm) go(); else if (imm.src) imm.pause(); }, { rootMargin: '25% 0px' }); near.observe(imm); unlab.push(() => near.disconnect()); imm.addEventListener('click', go); }
  if (fly && !noRoom()) {
    const pin = $('.pin', fly), path = fly.matches('.path'), v = GL.ready ? new (path ? Path : Parts)($('canvas', pin), pin, sound) : null, ln = $$('h2 span', fly);
    const show = ln.map((_, i) => (path ? LINES[i] : [i * .2 + .05, i * .2 + .165])); if (path) { ln.forEach((el, i) => { el.style.top = HIGH[i] * 100 + '%'; }); pin.addEventListener('click', () => v?.wave()); v?.say?.(ln.map((e) => e.textContent)); } const size = [];
    let lit = false; marks.push({ el: fly, fly: true, fn: (p, y, m) => {
      if (path && v) { room = { v, top: m.top, end: m.top + m.h - innerHeight }; v.far = y < -innerHeight || y > m.h; window.__room = () => ({ v, s: v.s, p: v.p, open: v.open, top: m.top, end: m.top + m.h - innerHeight }); }
      /* as soon as the world is a stone again, the page goes on by itself to the next section; the wheel upwards takes it back at any time */
      if (p < .82) lit = false; else if (false /* the page no longer goes on by itself: the stone stays where it came from */ && path && v && !calm && !lit) { lit = p >= .97; const n = fly.nextElementSibling?.querySelector('.ph,.pic,img'); if (!lit && p >= .925 && dir > 0 && n) { lit = true; const b = n.getBoundingClientRect(), to = Math.round(b.top + scrollY - Math.max(96, (innerHeight - b.height) / 2)); if (!(gliding && !rush && goal > to + innerHeight * .5)) rushTo([0, Math.min(to, maxY)], Math.min(to, maxY)); } }
      if (path) { document.body.classList.toggle('inroom', y > -40 && y < m.h - 50 && !!v?.cover); document.body.classList.toggle('blue', !!v?.blue); }
      const H = innerHeight;
      const a = clamp(1 + y / H), q = 1 - a, side = document.documentElement.clientWidth * .03 * q; pin.style.clipPath = q && !path ? `inset(${q * 9}% ${side}px ${q * 9}% round ${32 * Math.min(1, q * 6)}px)` : '';
      if (v) { v.p = path ? stay(p) : p; v.a = a; v.box = null; }
      ln.forEach((el, i) => { const [s0, s1] = show[i], k = (p - s0) / (s1 - s0), on = k > -.05 && k < 1.02; if (path) { /* in the tunnel the words have their own clock (end of grid.css) */ /* plain: the line is there while its scene is there, straight from the scroll (the timed version with its effects was taken out, 28 Dec 03:52) */ const sp = v?.s ?? p /* the place the picture itself has reached, so words and scene can never part */, o = v?.drawn === i ? 0 /* this line is painted in the scene itself */ : clamp((sp - s0) / .012) * clamp((s1 - sp) / .012); const own = v && v.drawn !== i && v.line(i, el, o) /* drawn in the scene, where it answers the hand (js/type.js) */; el.style.opacity = own ? 0 : o; el.style.visibility = o > 0 && !own ? 'visible' : 'hidden'; return; } el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const f = clamp((k + .05) / (path ? .30 : .16)), o = clamp((1.02 - k) / (path ? .24 : .14)), big = .86 + f * .08 + clamp(k) * .1 + (1 - o) ** 2 * .5; el.style.opacity = Math.min(f, o); if (v) { if (size[i]?.at !== innerWidth) { const t = [...el.children].map((c) => [c.offsetLeft, c.offsetTop, c.offsetLeft + c.offsetWidth, c.offsetTop + c.offsetHeight]); size[i] = { at: innerWidth, w: Math.max(...t.map((c) => c[2])) - Math.min(...t.map((c) => c[0])), h: Math.max(...t.map((c) => c[3])) - Math.min(...t.map((c) => c[1])) }; } if (path) v.words(i, size[i], Math.min(f, o)); else v.box = { w: size[i].w, h: size[i].h, k: Math.min(1, Math.min(f, o) * 1.6), i, el, z: big, on: Math.min(f, o) }; } /* the shapes make room for the words */ /* in the tunnel the words come up out of its depth, word after word, small and soft at first; leaving, they come towards the eye and go out of focus, as if one flew through them */ const f2 = 1 - (1 - f) ** 3, o2 = (1 - o) ** 2; if (path) el.style.opacity = o; el.style.transform = `translate(-50%,-50%) scale(${path ? .8 + .2 * f2 + o2 * .5 : big})`; el.style.filter = path ? (f < 1 || o < 1 ? `blur(${((1 - f) * 12 + o2 * 16).toFixed(1)}px)` : 'none') : o < 1 ? `blur(${(1 - o) * 8}px)` : 'none'; el.style.letterSpacing = path ? `${(-.02 + (1 - f2) * .06 + o2 * .05).toFixed(4)}em` : '';
        const w = el.children; for (let n = 0; n < w.length; n++) w[n].style.opacity = path ? clamp(f * (1 + .45 * (w.length - 1)) - n * .45) : .16 + .84 * clamp((k + .1) * 1.9 * w.length - n); /* the words light up one after the other, like being read */ });
      return a > .6 && p < 1 ? Math.min(1, .35 + Math.sin(p * Math.PI)) * clamp((1 - p) / .06) : 0;
    } });
  }
}
function extras() {
  const faqTo = (to) => $$('.faq article').forEach((a) => { const on = a === to; a.classList.toggle('on', on); $('button', a).setAttribute('aria-expanded', on); a.lastElementChild.inert = !on; });
  press('.faq button', (b) => { const a = b.closest('article'); faqTo(!fine && a.matches('.on') ? null : a); });
  { const box = $('.faq'); let t = 0, free = 0, x = -1, y = -1, want = null; /* the list moves while an answer opens: only a real move of the mouse counts, and not before the list stands still */
    if (box && fine) { box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || (e.clientX === x && e.clientY === y)) return; x = e.clientX; y = e.clientY; const a = e.target.closest?.('article'); if (a === want) return; want = a; clearTimeout(t); if (!a || a.matches('.on')) return; t = setTimeout(() => { if (want !== a || !a.isConnected) return; free = performance.now() + 480; faqTo(a); }, Math.max(70, free - performance.now())); }); box.addEventListener('pointerleave', () => { want = null; clearTimeout(t); }); } }
  press('[data-f]', (b) => {
    const f = b.dataset.f, all = $$('.tiles.all .tile[data-id]'), pr = $('.tiles.all'), wb = $('.wbk'); (f === 'books' ? wb : pr).animate([{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
    kind = f; pr.hidden = f === 'books'; wb.hidden = !!f && f !== 'books'; wb.querySelector('h2').hidden = !!f; if (!f) snap(); /* All: the projects, then the books in a section of their own */ all.forEach((t) => { t.hidden = !!f && byId[t.dataset.id].group !== f; }); layer?.planes.forEach((p) => { p.o = 0; }); measure(); const y = $('.work').getBoundingClientRect().top + scrollY - 20; if (scrollY > y) window.__scrollTo(y);
    $$('.tile').forEach((t) => t.classList.add('in'));
  });
  $$('.sr0').forEach(badge);
  const yard = $('.yard');
  if (yard) {
    untalk = days(yard, D.site.together, { calm, sound, email: D.links.email }); /* 1 Jan 2027 02:15, the user: this heading stands still and comes in like every other one */
  }
  const lost = $('.fz'); if (lost && GL.ready) new Roll(lost); else if (lost) { lost.querySelector('.fz-h').textContent = 'This page does not exist.'; lost.querySelector('.fz-i').remove(); }
  const fan = $('.fan');
  if (fan) {
    /* experience: an endless arc of cards; it opens out of one pile on scroll, drifts by itself, waits under the pointer, can be dragged */
    const own = $$('.xc', fan), n = own.length, room = Math.max(innerWidth, screen.width || 0) + 1200; let W = 0, cw = 1, step = 1, all = 0, pos = 0, v = 0, to = 0, s = 0, d = null, far = 0, hot = null, last = performance.now();
    for (let k = 1; n && k * n * own[0].offsetWidth < room; k++) own.forEach((c) => { const q = c.cloneNode(true); q.tabIndex = -1; q.setAttribute('aria-hidden', 'true'); fan.append(q); });
    const cs = $$('.xc', fan).map((c, i) => ({ c, i, f: $('.xi', c), h: 0, x: 0, t: 0, b: 0 })), mid = (n - 1) / 2; /* from left to right each card lies on the one before; the one under the pointer comes to the top: its right neighbour makes way, the order changes while the two do not touch, and it slides back under it */
    if (fine) cs.forEach((o) => { o.c.addEventListener('pointerenter', () => { hot = o; }); o.c.addEventListener('pointerleave', () => { if (hot === o) hot = null; }); });
    let mx = 0, my = 0; const tip = $('#drag');
    if (fine) { fan.addEventListener('pointerenter', () => { tip.textContent = 'Drag'; tip.classList.add('on'); }); fan.addEventListener('pointerleave', () => tip.classList.remove('on')); fan.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; tip.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%) scale(var(--z))`; }); }
    fan.addEventListener('pointerdown', (e) => { if (e.button) return; d = e.clientX; far = v = to = 0; });
    fan.addEventListener('pointermove', (e) => { if (d === null) return; const m = d - e.clientX; far += Math.abs(m); d = e.clientX; if (far > 6) { if (!fan.hasPointerCapture(e.pointerId)) { fan.setPointerCapture(e.pointerId); fan.classList.add('dg'); hot = null; } v = m; pos += m; } });
    const up = () => { d = null; fan.classList.remove('dg'); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => fan.addEventListener(t, up)); fan.addEventListener('dragstart', (e) => e.preventDefault());
    fan.addEventListener('click', (e) => { if (e.detail && far > 4) { e.preventDefault(); e.stopPropagation(); } }, true); /* the end of a drag never opens a card */
    $$('.ar2 button', fan.parentElement).forEach((b, k) => b.addEventListener('click', () => { v = 0; to += k ? step : -step; sound.click(); }));
    fan.addEventListener('focusin', (e) => { const o = cs.find((q) => q.c === e.target); if (o && o.c.matches(':focus-visible')) { to = o.x; v = 0; } });
    fan.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); to += k * step; } });
    marks.push({ el: fan, lay: () => { W = fan.clientWidth; cw = own[0]?.offsetWidth || 1; step = cw - (innerWidth < 821 ? 22 : 32); all = step * cs.length; }, fn: (p, y) => {
      const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), go = calm ? 1 : clamp((innerHeight * .95 + y) / (innerHeight * .55)); last = now;
      if (tip.classList.contains('on') && fan.matches(':hover')) tip.classList.toggle('inv', document.elementFromPoint(mx, my)?.closest('.xc')?.dataset.c === '1');
      s += (1 - (1 - go) ** 2 - s) * (calm ? 1 : 1 - Math.exp(-dt * 8));
      if (d === null) { const j = to * (1 - Math.exp(-dt * 7)); to -= j; pos += j + v + (calm || hot || still0() || fan.contains(document.activeElement) && document.activeElement.matches(':focus-visible') ? 0 : 42 * dt * s); v *= Math.exp(-dt * 3.6); }
      const half = Math.max(W / 2, step * 1.5);
      cs.forEach((o) => { o.t = clamp(o.t + (hot === o ? 1 : -1) * (calm ? 1 : dt / .5)); o.b = Math.sin(o.t * Math.PI) ** 1.5 * (cw - step + 20); });
      cs.forEach((o) => {
        const x = (((o.i - mid) * step - pos + all / 2) % all + all) % all - all / 2, a = Math.max(-1.6, Math.min(1.6, x / half)), r = a * (3 + 2.5 * s); o.x = x; const way = calm ? 0 : cs[(o.i + cs.length - 1) % cs.length].b * s; o.h = o.t * o.t * (3 - 2 * o.t);
        o.c.style.visibility = Math.abs(x) * s > W / 2 + cw ? 'hidden' : ''; o.c.style.zIndex = Math.round(x / step) + 40 + (o.t > .5 ? 100 : 0);
        o.c.style.transform = `translate(${x * (.03 + .97 * s) + way}px,${a * a * 34 * s}px) rotate(${r}deg)`; o.f.style.transform = `translateY(${-16 * o.h}px) rotate(${-r * o.h}deg) scale(${1 + .025 * o.h})`;
      }); return 0;
    } });
  }
  const tome = $('.tome');
  if (tome && (calm || phone.matches)) { tome.style.setProperty('--turn', 1); tome.classList.add('flat'); }
  else if (tome) {
    /* the scroll only gives the sign: one scroll down opens the book, one scroll up closes it. The turn itself runs on its own clock, always to its end (28 Dec 06:00, user: never stuck half way) */
    const box = $('.tm-in', tome), leaf = $('.tm-leaf', tome); let to = 0, o = 0, v = 0, was = -1, then = performance.now(), turnY = scrollY, sense = 1;
    marks.push({ el: tome, fn: () => {
      const now = performance.now(), dt = Math.min(.05, (now - then) / 1000), r = tome.getBoundingClientRect(), H = innerHeight, y = scrollY, top = r.top / H; then = now;
      if ((y - turnY) * sense > 0) turnY = y; else if (Math.abs(y - turnY) > 16) { sense = -sense; turnY = y; } /* a trembling finger is no change of direction */
      const want = top > .9 ? 0 : top < 0 ? 1 : sense > 0 && top < .46 ? 1 : sense < 0 && top > .22 ? 0 : to;
      if (want !== to) { to = want; /* 28 Dec 13:09, user: the page rests a moment at the opening book, in the middle of the window, so that one sees what happens; upwards it is free at once */ if (to && fine && byWheel && now - wheel < 1500 && r.bottom > H * .5) { rush = halt = 0; cur = y; goal = clamp(Math.round(y + r.top - (H - r.height) / 2), 0, maxY); gliding = true; restTo = now + 2100; restEnd = now + 4500; } if (r.bottom > 0 && r.top < H) sound.whoosh?.(!!to); }
      if (r.bottom < 0 || r.top > H) { o = to; v = 0; } /* out of sight: nothing to show */
      else for (let k = 0, h = dt / 4; k < 4; k++) { v += ((to - o) * 42 - v * 13) * h; o += v * h; } /* a soft spring without overshoot; turning round half way has no jerk */
      if (to && o < 1 && now < restTo) restTo = Math.min(restEnd, Math.max(restTo, now + 700)); /* and until it lies open */
      if (Math.abs(to - o) < .0008 && Math.abs(v) < .01) { o = to; v = 0; }
      if (o === was) return 0; was = o; const flat = o === 1; tome.classList.toggle('flat', flat);
      box.style.transform = flat ? '' : `translateX(${(o - 1) * 25}%)`; leaf.style.transform = flat ? '' : `rotateY(${-180 * o}deg)`; return 0;
    } });
  }
  const row = $('.row'), tip = $('#drag'); tip.classList.remove('on');
  if (row) {
    /* endless: three copies side by side, drifting on their own; drag, swipe and arrow keys push them */
    const own = $$('figure', row); trim(own); const wide = own.length * (own[0].offsetWidth + 24), copies = Math.max(2, Math.ceil(innerWidth * 1.5 / wide) + 1); for (let k = 0; k < copies; k++) own.forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('button', c).forEach((b) => { b.tabIndex = -1; }); row.append(c); });
    let d = null, v = 0, pos = 0, to = 0, near = false, last = performance.now(), mx = 0, my = 0;
    new IntersectionObserver((es) => { near = es[0].isIntersecting; }).observe(row);
    const step = (now) => {
      if (!row.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (near) {
        if (d === null) { pos += (calm || still0() ? 0 : 46 * dt) + v; v *= Math.exp(-dt * 3.6); const j = to * (1 - Math.exp(-dt * 7)); to -= j; pos += j; }
        const span = row.children[own.length].offsetLeft - own[0].offsetLeft; pos = ((pos % span) + span) % span; row.scrollLeft = pos;
        if (tip.classList.contains('on')) tip.classList.toggle('inv', document.elementFromPoint(mx, my)?.closest('figure')?.dataset.c === '1');
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    row.addEventListener('pointerdown', (e) => { if (e.target.closest('.more')) return; d = e.clientX; v = 0; to = 0; if (fine) row.setPointerCapture(e.pointerId); row.classList.add('dg'); sound.click(); });
    row.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (fine) tip.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%) scale(var(--z))`; if (d === null) return; v = d - e.clientX; d = e.clientX; pos += v; });
    const end = () => { if (d === null) return; d = null; row.classList.remove('dg'); }; row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end);
    if (fine) { row.addEventListener('pointerenter', () => { tip.textContent = 'Drag'; tip.classList.add('on'); }); row.addEventListener('pointerleave', () => tip.classList.remove('on')); }
    $$('.says .ar2 button').forEach((b, i) => b.addEventListener('click', () => { sound.click(); v = 0; to += (i ? 1 : -1) * (own[1].offsetLeft - own[0].offsetLeft); }));
    row.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); to += s * (own[1].offsetLeft - own[0].offsetLeft); } });
  }
  $$('img').forEach((i) => i.complete || i.addEventListener('load', soon, { once: true }));
}

/* ---------- moving between pages ---------- */
const valid = (r) => !!(PAGES[r] || D.cases[r]), routeNow = () => { const r = location.hash.slice(1); if (r && r !== '404' && valid(r)) return r; const p = routeAt(location.pathname); return p && valid(p) ? p : '404'; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), wipe = $('#wipe');
const run = (ms, fn) => new Promise((done) => { const s = performance.now(); const f = () => { const k = clamp((performance.now() - s) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : done(); }; f(); });
const io = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
let water1 = null; const sheetInk = () => (getComputedStyle($('#wipe path')).fill.match(/[\d.]+/g) || [245, 242, 234]).slice(0, 3).map(Number);
/** The water opens in rings and the page comes up under it: after a page change and, the same way, after the loader. */
const surface = (w) => { root.animate([{ transform: 'translateY(90px)' }, { transform: 'none' }], { duration: 1500, easing: EASE }); return run(1250, (k) => w.clear(1 - (1 - k) ** 1.9)); };
let queued = null; /* a click during a page change is not lost: it follows right after */
async function travel(route, from, push = true, at = '') { /* at: the place on the new page to open at */
  const y = push ? at || 0 : history.state?.y || 0; if (busy) { queued = [route, push, at]; return; } if (route === here && push) { const t = typeof at === 'string' && at && $(at); menu(false); go(t ? t.getBoundingClientRect().top + scrollY - 88 : 0); return; } busy = true; menu(false); body.classList.add('lock');
  clearTimeout(kt); if (push) { keepAt({ y: Math.round(scrollY) }, ''); pushTo({}, '', pathOf(route)); } sound.whoosh(true);
  if (from?.getBoundingClientRect().width > 40 && D.cases[route] && !calm) await zoom(route, from);
  else if (calm) await mount(route, y);
  else {
    /* the next page's name in a sheet of water: it rises, the name comes up soft and gets clear, and the water opens in rings on the new page */
    const p = $('p', wipe); p.innerHTML = nameOf(route).split(' ').map((w) => `<span>${esc(w)}</span>`).join(''); water1 ||= veil(wipe); water1.start(sheetInk()); wipe.className = 'on';
    p.animate([{ opacity: 0, filter: 'blur(12px)', transform: 'translateY(36px) scale(1.05)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 800, delay: 380, easing: EASE, fill: 'both' });
    root.animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }], { duration: 860, easing: 'cubic-bezier(.65,0,.35,1)' });
    await run(860, (k) => water1.rise(io(k))); await mount(route, y); await run(300, () => water1.still()); sound.whoosh(false);
    p.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(12px)', transform: 'scale(1.07)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
    await run(220, () => water1.still()); await surface(water1); wipe.className = '';
  }
  body.classList.remove('lock'); busy = false; measure();
  if (queued) { const [r, p, a] = queued; queued = null; if (r !== here) travel(r, null, p, a); }
}
/** The clicked picture travels in one single move from its card to its place on the case study, while the old page fades out behind it and the new one in.
    Only transform and opacity move, so it stays smooth while the new page is being built. */
async function zoom(route, img) {
  const r = img.getBoundingClientRect(), src = img.currentSrc || img.src, veil = document.createElement('div'), el = document.createElement('div'), ease = 'cubic-bezier(.65,0,.15,1)';
  veil.className = 'veil'; el.className = 'fly1'; el.innerHTML = `<img src="${src}" alt="">`; Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); body.append(veil, el);
  const hero = new Image(); hero.src = L(D.cases[route].heroImage.img); const ready = Promise.race([hero.decode().catch(() => {}), wait(1500)]);
  await Promise.all([veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-in-out', fill: 'forwards' }).finished, ready]);
  await mount(route); const h = $('.pic.full img'), p = layer?.planes.find((q) => q.img === h), t = h.getBoundingClientRect(); if (p) p.hold = true; else h.style.opacity = 0;
  Object.assign(el.style, { left: t.left + 'px', top: t.top + 'px', width: t.width + 'px', height: t.height + 'px' });
  if ((h.currentSrc || h.src) !== src) { hero.alt = ''; el.append(hero); hero.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 120, easing: 'ease-in-out', fill: 'both' }); }
  const o = { duration: 1050, easing: ease, fill: 'both' }, k = r.width / t.width; if (img.dataset.gl !== undefined || img.closest('.rp')) el.firstElementChild.animate([{ transform: 'scale(1.087)' }, { transform: 'none' }], o); /* in its frame the picture was a little larger (parallax) */
  const move = el.animate([{ transform: `translate(${r.left - t.left}px,${r.top - t.top}px) scale(${k})` }, { transform: 'none' }], o); if (Math.abs(r.height / k - t.height) > 1) el.animate([{ height: r.height / k + 'px' }, { height: t.height + 'px' }], o); /* another shape: cropped on the way, never stretched */
  el.animate([{ borderRadius: 24 / k + 'px' }, { borderRadius: getComputedStyle(h.parentElement).borderRadius }], o);
  veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 200, easing: 'ease-in-out', fill: 'both' }).finished.then(() => veil.remove()); sound.whoosh(false);
  await move.finished; if (p) { p.hold = false; p.o = 1; p.z = 0; layer.lastY = -1; } else h.style.opacity = '';
  await wait(120); await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished; el.remove();
}
let skip = false;
/* every step in the browser's history remembers how far down the visitor was; Back and Forward return there */
let kt; addEventListener('scroll', () => { clearTimeout(kt); kt = setTimeout(() => { if (!busy && routeNow() === here) keepAt({ y: Math.round(scrollY) }, ''); }, 150); }, { passive: true });
addEventListener('popstate', (e) => { e.stopImmediatePropagation(); /* so Analytics does not count it twice */ if (routeNow() !== here) travel(routeNow(), null, false); });

/** Projects without a case study open large, with their text. */
const box = $('#show');
/** An earlier version of the site: its whole home page, to scroll through. */
const older = (n) => { const [, t, by] = VERS.find((x) => x[0] === n); box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="oldv"><h2 class="h3">${t}</h2><p>${by}</p><img src="/img/versions/${n}.webp" alt="The whole home page of the website, ${t}"></div>`; box.showModal(); box.scrollTop = 0; body.classList.add('lock'); sound.whoosh(true); };
function preview(p, img) {
  const r = img.getBoundingClientRect(); box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="bx"><img src="${img.currentSrc || img.src}" alt="${esc(p.alt)}"><div><p class="tg">${esc(p.category)}</p><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p>${p.link ? `<div class="cta">${pill(p.link, p.linkText || 'Visit', 'dark')}</div>` : ''}</div></div>`;
  box.showModal(); body.classList.add('lock'); sound.whoosh(true); const im = $('.bx img'), t = im.getBoundingClientRect(), big = new Image(); big.src = L(p.img); big.decode().then(() => { im.src = big.src; }).catch(() => {});
  if (!calm) { box.animate([{ backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: 'rgb(255,255,255)' }], 450); im.animate([{ transform: `translate(${r.left + r.width / 2 - t.left - t.width / 2}px,${r.top + r.height / 2 - t.top - t.height / 2}px) scale(${r.width / t.width})` }, { transform: 'none' }], { duration: 850, easing: EASE }); $('.bx>div').animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 250, easing: EASE, fill: 'backwards' }); }
}
box.addEventListener('close', () => { body.classList.remove('lock'); sound.whoosh(false); }); box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('#x') || e.target.matches('.bx,.qx,.jx,.jt,.rdr')) box.close(); });

/** The whole testimonial, when its card is too small for it. */
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('.more'); if (!b) return; const q = D.quotes[+b.closest('figure').dataset.q];
  box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="qx bx0"><div><b class="pk">${esc(q.name)}</b><blockquote>${esc(q.quote)}</blockquote><figcaption>${face(q)}</figcaption></div></div>`;
  box.showModal(); body.classList.add('lock'); sound.whoosh(true); if (!calm) $('.qx>div').animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
});
/* a picture that cannot load: people get their initials, work gets a calm panel with the logo */
document.addEventListener('error', (e) => { const i = e.target; if (i.tagName !== 'IMG') return; if (i.dataset.n) { const n = document.createElement('i'); n.className = 'nm'; n.textContent = i.dataset.n; i.replaceWith(n); } else i.closest('.pic')?.classList.add('gone'); }, true);

/** A few pages of a book open inside the site, page under page (js/books.js). */
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('[data-rd]'); if (!a) return; const k = a.dataset.rd, n = +a.dataset.n || 1;
  box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="rdr n" tabindex="-1">${sheets(k).map(([src, t], i) => `<div><img src="${src}" width="1240" height="${k === 'identity' ? 1759 : 1754}" alt="${esc(BOOKS[k].name + ', ' + t)}" decoding="async"${Math.abs(i + 1 - n) > 1 ? ' loading="lazy"' : ''}></div>`).join('')}</div>`;
  box.showModal(); body.classList.add('lock'); sound.whoosh(true); const host = $('.rdr', box); host.focus({ preventScroll: true }); box.scrollTop = n > 1 ? host.children[n - 1].offsetTop - 88 : 0;
  if (!calm) host.animate([{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: EASE });
});

/* ---------- showreel ---------- */
const film = $('#film');
/** The badge leans towards the pointer and turns faster under it; a click opens the film out of the badge. */
function badge(b) {
  const ring = $('.ring', b).getAnimations?.()[0], lean = (x, y) => { b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px'); };
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  if (fine && !calm) { b.addEventListener('pointerenter', () => ring?.updatePlaybackRate(3.2)); b.addEventListener('pointerleave', () => { ring?.updatePlaybackRate(1); lean(0, 0); }); b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); lean((e.clientX - r.left - r.width / 2) * .22, (e.clientY - r.top - r.height / 2) * .22); }); }
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); play(b); });
}
/* On the home page the badge has its place on the hero picture. Once the page is scrolled it glides into the bottom right corner and stays there; back at the top it glides home.
   The cross, or having watched the reel, hides the one in the corner until the page is loaded again. */
const tag1 = document.createElement('div'); let off = true /* the showreel button stays on the hero picture; false: it travels along at the bottom right */, out = false, spot = null;
if (D.look.reel && D.site.showreel) {
  tag1.id = 'sr1'; tag1.inert = true; tag1.innerHTML = REEL.replaceAll('arc"', 'arc1"') + '<button type="button" class="x1" aria-label="Hide showreel button"><svg viewBox="2 2 20 20" aria-hidden="true"><path d="M5.25 5.25L18.75 18.75M18.75 5.25L5.25 18.75"/></svg></button>';
  body.append(tag1); badge($('.sr0', tag1)); $('.x1', tag1).addEventListener('click', done);
}
/** Watched or closed: only the one on the hero picture stays. */
function done() {
  off = true; const h = $('.hero .sr0'); if (h) h.style.visibility = ''; if (!out) return; out = false; tag1.inert = true; tag1.classList.remove('on');
  if (!calm) tag1.animate([{ visibility: 'visible', opacity: 1, scale: 1 }, { visibility: 'visible', opacity: 0, scale: .2 }], { duration: 450, easing: 'cubic-bezier(.6,0,.8,.2)' });
}
/** Every frame: a soft spring pulls the badge towards its place, so it starts, turns round and arrives without a jerk. */
function tag(dt) {
  if (off || film.open) return; const h = $('.hero .sr0'); if (!h || $('#load') || body.classList.contains('lock')) return;
  const low = scrollY > innerHeight * (out ? .05 : .12); if (!low && !out) return;
  const a = h.getBoundingClientRect(), c = { x: innerWidth - parseFloat(css1.right) - tag1.offsetWidth / 2, y: innerHeight - parseFloat(css1.bottom) - tag1.offsetHeight / 2, k: 1 }, home = { x: a.left + a.width / 2, y: a.top + a.height / 2, k: a.width / tag1.offsetWidth };
  if (!out) { out = true; spot = home.y < -a.height ? { ...c } : { ...home }; spot.v = { x: 0, y: 0, k: 0 }; tag1.inert = false; tag1.classList.add('on'); h.style.visibility = 'hidden'; }
  const to = low ? c : home, w = 5.2; let left = 0;
  for (const q of ['x', 'y', 'k']) { if (calm) spot[q] = to[q]; else for (let i = 0; i < 4; i++) { const g = dt / 4; spot.v[q] += (w * w * (to[q] - spot[q]) - 2 * w * spot.v[q]) * g; spot[q] += spot.v[q] * g; } left += Math.abs(to[q] - spot[q]) + Math.abs(spot.v[q]) * .05; }
  if (low && left < .3) Object.assign(spot, c, { v: { x: 0, y: 0, k: 0 } });
  if (!low && left < .8) { out = false; tag1.inert = true; tag1.classList.remove('on'); tag1.style.transform = ''; h.style.visibility = ''; return; }
  tag1.style.transform = `translate(${spot.x - c.x}px,${spot.y - c.y}px) scale(${spot.k})`;
}
const css1 = getComputedStyle(tag1);
let from = null, closing = false, seenReel = false;
const hole = (open) => { const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return `circle(${open ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) : r.width / 2}px at ${x}px ${y}px)`; };
/** The reel's own sound fades too, so the two never mix. */
const fade = (v, to, ms, wait = 0) => new Promise((ok) => { const a = v.volume, t0 = performance.now() + wait, f = () => { const k = clamp((performance.now() - t0) / ms); v.volume = clamp(a + (to - a) * k); k < 1 && v.isConnected ? setTimeout(f, 16) : ok(); }; f(); });
function play(b) {
  const f = D.site.showreel; from = b; film.innerHTML = `<div tabindex="-1"><video src="${esc(f.src)}" playsinline controls${f.loop ? ' loop' : ''}></video><button type="button" class="pill"><span data-t="Close">Close</span><i></i></button></div>`;
  film.showModal(); body.classList.add('lock'); seenReel = true; sound.whoosh(true); sound.duck(true); const v = $('video', film); v.volume = 0; fade(v, LOUD, 900, 450); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); film.firstChild.focus({ preventScroll: true });
  if (!calm) film.firstChild.animate([{ clipPath: hole(false) }, { clipPath: hole(true) }], { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)' });
}
async function stop() {
  if (closing || !film.open) return; closing = true; const v = $('video', film), low = fade(v, 0, 500);
  if (!calm) await film.firstChild.animate([{ clipPath: hole(true) }, { clipPath: hole(false) }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
  await low; v.pause(); sound.duck(false); film.close(); film.innerHTML = ''; body.classList.remove('lock'); closing = false; if (seenReel) done(); else from?.focus({ preventScroll: true });
}
film.addEventListener('cancel', (e) => { e.preventDefault(); stop(); }); film.addEventListener('click', (e) => { if (e.target.closest('.pill')) stop(); });

/* ---------- menu, clicks, sounds ---------- */
/* ---------- the hero: its name becomes the corner name, its film grows (31 Dec 22:17, the user) ---------- */
const mixn = (a, b, t) => a + (b - a) * t, soft1 = (t) => t * t * (3 - 2 * t); let hs = '';
let hp2 = -1, hp1 = -1, brOn = false; const brClear = () => { if (brOn) { brOn = false; body.classList.remove('morph'); $('.brand').style.cssText = ''; } };
/** The greeting in the footer goes through five languages, twice, and rests on the first; it starts again when the footer comes back into view. */
let greeting = 0;
function greet(l) {
  clearInterval(greeting); const all = [D.site.footerHeading, 'Say नमस्ते!' /* each greeting in its own script, 1 Jan 2027 09:21 */, 'Say Hola!', 'Say Bonjour!', 'Say Ciao!']; let n = 0, was = false; if (GL.calm || !/^Say \S+$/.test(all[0])) return; document.fonts.load('500 40px "Hello Hindi"', 'नमस्ते').catch(() => {});
  greeting = setInterval(() => { const seen = l.seen && !document.hidden && l.age > 1.8; if (seen && !was && n >= all.length * 2) n = 0; was = seen; if (seen && n < all.length * 2) l.say(all[++n % all.length]); }, 1200); /* twice as fast, 1 Jan 2027 05:47 */
}
/** Is it dark under the corner name? It is plain text there and turns white over dark things (1 Jan 2027 16:55). Pictures are read at the spot, very small. */
const inkSpot = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); inkSpot.canvas.width = inkSpot.canvas.height = 4;
function darkAt(r) {
  const X = r.left + 26, Y = (r.top + r.bottom) / 2;
  for (const e of document.elementsFromPoint(X, Y)) {
    if (e.closest('#dock,#top,.brand,#menu')) continue;
    if (e.matches('img,video')) { const p = e.getBoundingClientRect(), W = e.naturalWidth || e.videoWidth, H = e.naturalHeight || e.videoHeight; if (!W || !p.width) continue;
      const k = Math.max(p.width / W, p.height / H), sx = (X - 26 - p.left + (W * k - p.width) / 2) / k, sy = (Y - 12 - p.top + (H * k - p.height) / 2) / k;
      try { inkSpot.fillStyle = '#fff'; inkSpot.fillRect(0, 0, 4, 4); inkSpot.drawImage(e, Math.max(0, sx), Math.max(0, sy), 56 / k, 24 / k, 0, 0, 4, 4); const d = inkSpot.getImageData(0, 0, 4, 4).data; let l = 0; for (let i = 0; i < 64; i += 4) l += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; return l / 16 < 118; } catch { return false; } }
    const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (c && (c[3] ?? 1) > .5) return .3 * c[0] + .59 * c[1] + .11 * c[2] < 118;
  }
  return false;
}
function nameSize() { const w = document.documentElement.clientWidth; const H = innerHeight, tall = w / H <= .8; /* every device, 1 Jan 2027 16:31: a fold or a small tablet gives the name only the height it has; an upright tablet the full width */ return w < 821 && w < H ? (w < 560 ? w * .25 : Math.min(w * .25, Math.max(104, (H - 380) * .23))) : w > 820 && tall ? w * .25 : Math.min(innerHeight * .25, w * .136); }
function heroStep(dt) {
  const h = $('.hero'), sh = h && $('.sh', h); if (!sh) { hp1 = hp2 = -1; brClear(); if (hs) { hs = ''; body.classList.remove('big1'); } return; }
  const W = document.documentElement.clientWidth, H = innerHeight, n = heroName, big = W > 820, y = scrollY - h.offsetTop; if (!n?.size) return;
  const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hpad')) || 24, cv = n.canvas, nh = cv.parentElement.offsetHeight, film1 = $('.sr0', sh), all = [$('.ttl', h), $('.con', h)];
  const p1 = clamp((y / (h.offsetHeight - H) - .015) / .74); hp1 = hp1 < 0 || calm || !big ? p1 : hp1 + (p1 - hp1) * (1 - Math.exp(-Math.min(dt, .05) * 6.5)); if (Math.abs(p1 - hp1) < .0004) hp1 = p1;
  const dz = big && $('.vs') ? dockAt() : null, q1 = dz ? clamp((scrollY - dz[0]) / Math.max(1, dz[1] - dz[0])) : 0; hp2 = hp2 < 0 || calm ? q1 : hp2 + (q1 - hp2) * (1 - Math.exp(-Math.min(dt, .05) * (lay ? 34 : 9))); if (Math.abs(q1 - hp2) < .0006) hp2 = q1;
  const q = hp2, p = hp1, key = [q > 0 && q < 1 ? scrollY.toFixed(1) : '', q.toFixed(5), dz?.[1], W, H, big ? p.toFixed(5) : Math.round(y * 2), n.size, nh].join(); if (key === hs) { if (big && n.done && n.frame) n.keep(); return; } hs = key; brClear();
  if (!big) { for (const c of $$('.in2>div>*,.nc,.vs')) c.style.opacity = ''; sh.style.cssText = film1.style.transform = ''; for (const c of all) c.style.cssText = ''; cv.style.opacity = ''; body.classList.toggle('big1', y + parseFloat(getComputedStyle($('.brand')).height) < cv.parentElement.offsetTop + n.base); n.frame = null; return; }
  /* the film: six columns at the top right, under the words of the header; it grows to the left and down. It has its full size from the start and is only shown smaller: no new layout in any frame */
  const low = H < 521, tall = W / H <= .8, e = soft1(p), T1 = low ? 66 : 88, w1 = W - pad * 2, h1 = H - T1 - pad, w0 = tall ? w1 : (w1 - 24) / 2, h0 = Math.min(w0 * 9 / 16, H - T1 - pad - (low ? 140 : 236)), vs = q > 0 && $('.vs').getBoundingClientRect(), hr = vs && sh.parentElement.getBoundingClientRect(), e2 = mixn(q, soft1(q), .4), at = (a, b) => (vs ? mixn(a, b, e2) : a), w = at(mixn(w0, w1, e), vs.width), hh = at(mixn(h0, h1, e), vs.height), x = at(W - pad - mixn(w0, w1, e), vs.left) - (vs ? hr.left : 0), ty = at(T1, vs.top + Math.min(0, scrollY - (dz?.[1] ?? 0))) /* straight to the place it will have in the window, never below its edge */ - (vs ? hr.top : 0), s = w / w1, he = Math.max(h1, w1 * 9 / 16), cut = Math.max(0, (he - hh / s) / 2);
  Object.assign(sh.style, { left: 0, top: 0, width: w1 + 'px', height: he + 'px', aspectRatio: 'auto', transformOrigin: '0 0', transform: `translate(${x}px,${ty - cut * s}px) scale(${s})`, clipPath: `inset(${cut}px 0 round ${at(24, 18) / s}px)` }); film1.style.transform = `scale(${1 / s})`;
  if (dz) { const f = soft1(clamp((q - .8) / .2)); for (const c of $$('.in2>div>*,.nc')) if (!c.matches('.vs')) c.style.opacity = c.querySelector('.vs') ? '' : f; $('.vs').style.opacity = 0; } /* the words come as the film clears their place */
  const o = 1 - soft1(clamp(p / .42)); h.style.setProperty('--nh', nh - 12 + 'px'); cv.style.opacity = o; cv.style.visibility = o ? '' : 'hidden'; for (const c of all) { c.style.opacity = o; c.style.visibility = o ? '' : 'hidden'; } body.classList.toggle('big1', o > .4);
  n.frame = [x, ty, w, hh, [0, pad + Math.max(...n.set.map((q) => q.w)), nh]];
  if (n.done) n.keep();
}
/** The silent film in the hero starts after the page is open, plays only while it is seen, and a click anywhere on it opens the whole reel with sound. */
function heroFilm() {
  const sh = $('.hero .sh'); if (!sh) return; sh.addEventListener('click', () => $('.sr0', sh)?.click()); if (calm) return;
  const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' }); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; const reel0 = '/video/reel-' + (innerWidth < 821 ? 'm' : 'd'); const film0 = reel0 + (v.canPlayType('video/mp4; codecs="hvc1.1.6.L120.90"') === 'probably' ? 'h' : '') + '.mp4'; /* the smaller file where the device can play it */ v.addEventListener('error', () => { if (v.src.endsWith('h.mp4')) { v.src = reel0 + '.mp4'; v.play().catch(() => {}); } }); v.style.opacity = 0; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true });
  setTimeout(() => { if (!sh.isConnected) return; v.src = film0; sh.prepend(v); const io = new IntersectionObserver(([e]) => { if (!sh.isConnected) return io.disconnect(); e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }); io.observe(sh); }, 900);
}

document.body.insertAdjacentHTML('beforeend', `<aside aria-label="Award"><a id="mzb" href="https://me.muz.li/mohit/mohit-panchal-ui-ux-designer-product-designer-remote-worldwide-2" target="_blank" rel="noopener" aria-label="Muzli Nominee, opens in a new tab"><i class="mk" aria-hidden="true"></i><span class="tx">Nominee</span></a></aside>`); /* 1 Jan 2027: the Muzli nomination, at the left edge */
/* 2 Jan 2027: one link, Books; it opens the Work page with its filter on */
$('#menu').innerHTML = `<div>${[...['home', 'work', 'about'].map((r) => `<a href="#${r}" data-r="${r}">${NAMES[r]}<i></i></a>`), `<a href="#work" data-f0="books">Books<i></i></a>`, `<a href="mailto:${D.links.email}">Contact<i></i></a>`].join('')}<button class="insb" type="button">Inspect<kbd>G</kbd></button></div><div class="mt"><button type="button">Let's talk<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.75 7.75A4 4 0 0 1 6.75 3.75L17.25 3.75A4 4 0 0 1 21.25 7.75L21.25 13.25A4 4 0 0 1 17.25 17.25L12.601 17.25A1 1 0 0 0 11.976 17.469L8.812 20.001A0.961 0.961 0 0 1 7.25 19.25L7.25 18.25A1 1 0 0 0 6.25 17.25L5 17.25A2.25 2.25 0 0 1 2.75 15ZM7.5 8.75L16.5 8.75M7.5 12.5L13 12.5"/></svg></button></div><div><a href="#versions" data-r="versions">${NAMES.versions}<i></i></a>${[...D.links.menu, ...D.links.footer].filter((l, i, a) => l !== coffee && a.findIndex((x) => x.href === l.href) === i).map((l) => ext(l.href, l.name, '')).join('')}</div><div class="mi">${D.links.social.map((l) => SOC[l.name] ? `<a href="${esc(l.href)}" target="_blank" rel="noopener" aria-label="${esc(l.name)}"><svg viewBox="2 2 20 20" aria-hidden="true">${SOC[l.name]}</svg></a>` : '').join('')}${coffee ? `<a href="${esc(coffee.href)}" target="_blank" rel="noopener" aria-label="${esc(coffee.name)}"><svg viewBox="2 2 20 20" aria-hidden="true">${CUP}</svg></a>` : ''}</div>`;
$('#menu .insb').addEventListener('click', () => { menu(false); $('#ins')?.click(); });
$('#menu .mt button').addEventListener('click', () => { menu(false); $('#talk').click(); });
const burger = $('#burger'), nav = $('#menu');
/* phone menu open: a finger never moves the page below; only the menu itself may scroll, if it is taller than the window */ const noMove = (e) => { if (innerWidth <= 820 && !(nav.contains(e.target) && nav.scrollHeight > nav.clientHeight + 1)) e.preventDefault(); };
function menu(o) { if (body.classList.contains('mn') === o) return; if (o) { const w = here === 'work' && kind === 'books' || ORDER.includes(here) ? 'books' : D.cases[here] ? 'work' : here; $$('#menu a').forEach((a) => a.classList.toggle('now', (a.dataset.f0 || a.dataset.r) === w)); nav.style.setProperty('--mh', Math.round(Math.min(innerHeight, window.visualViewport ? visualViewport.height * visualViewport.scale : innerHeight, /iPhone/.test(navigator.userAgent) && !navigator.standalone && innerHeight > innerWidth ? screen.height - 59 : 9999)) + 'px'); } document[o ? 'addEventListener' : 'removeEventListener']('touchmove', noMove, { passive: false }); body.classList.toggle('mn', o); burger.setAttribute('aria-expanded', o); nav.inert = !o; if (o) nav.classList.toggle('wide', !body.classList.contains('attop')); /* as wide as it opened, until it opens again */ if (o) nav.style.setProperty('--mw', Math.round(burger.getBoundingClientRect().right - $('#snd').getBoundingClientRect().left) + 'px'); const s = $('span', burger); s.textContent = s.dataset.t = o ? 'Close' : 'Menu'; }
/** Puts text on the clipboard; the second way is for frames where the browser keeps the first one locked. */
const copy = async (t) => {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* try the older way */ }
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; body.append(a); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* nothing more to try */ } a.remove(); return ok;
};
if (fine) glass($('#dock'), $('#dock'), { id: 'lensd', soft: 5, bend: 46, rim: .4 });
liquid([[$('#dock'), 20, 4, 4], [$('#top'), 20, 4, 4]]);
inspector({ copy, click: () => sound.click() });
/* 29 Dec 17:33: "Let's talk" and "Contact" lead to the form "Let's work together" at the end of every page; before, they opened the mail program, which many visitors do not have set up. Without the form (404) the mail address still works */
document.addEventListener('click', (e) => { const b = e.target.closest?.('a[href^="mailto:"]'), f = $('.tog'); if (!b || !f || f.contains(b) || b.closest('#show,#film') || e.metaKey || e.ctrlKey) return; e.preventDefault(); sound.click(); if (body.classList.contains('mn')) $('#burger')?.click(); setTimeout(() => { const to = Math.round(f.getBoundingClientRect().top + scrollY - 88), near = to - innerHeight * 1.5; /* straight there, not through the immersive section */ if (scrollY < near && !room?.v.open) { cur = goal = near; gliding = false; scrollTo(0, near); } requestAnimationFrame(() => window.__scrollTo(to)); }, 60); });
let copied = 0;
document.addEventListener('click', async (e) => {
  const b = e.target.closest?.('.mail'); if (!b) return; const ok = await copy(D.links.email), t = $('em', b); b.focus({ preventScroll: true });
  if (!ok) { getSelection().setBaseAndExtent(b.firstChild, 0, b.firstChild, b.firstChild.length); }
  sound.click(); t.textContent = ok ? 'Copied' : 'Press copy'; b.classList.toggle('ok', ok); clearTimeout(copied); copied = setTimeout(() => { b.classList.remove('ok'); t.textContent = 'Copy'; b.blur(); }, 1800);
});
burger.addEventListener('click', () => menu(!body.classList.contains('mn')));
addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
$('#snd').addEventListener('click', (e) => { e.stopPropagation(); $('#snd').setAttribute('aria-pressed', sound.toggle()); });
const wake = (e) => { if (e.target.closest?.('#snd')) return; if (!sound.on || sound.live) return; sound.start(); $('#snd').setAttribute('aria-pressed', sound.on); }; ['pointerup', 'keydown'].forEach((n) => addEventListener(n, wake, { capture: true })); /* every time, so that it also comes back after the browser has put it to sleep */
document.addEventListener('visibilitychange', () => sound.pause(document.hidden));
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menu,#burger,#ins')) menu(false); const a = e.target.closest('a'); if (e.target.closest('a,button') && !e.target.closest('#burger') || e.target.closest('#burger')) sound.click();
  if (!a || !(a.dataset.go || a.hash) || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.protocol === 'mailto:') return; e.preventDefault(); const r = a.dataset.go || a.hash.slice(1), row = a.closest('.ix') && a.dataset.id && $('.ix .rp img'), im = row || $('.tile img', a.parentElement) && $('img', a);
  if (r === 'work') { const f = a.dataset.f0 || ''; if (here === 'work' && f) { menu(false); $(`[data-f="${f}"]`)?.click(); return; } if (here !== 'work') kind = f; } if (row) row.src = L(byId[a.dataset.id].img); if (a.dataset.v) older(a.dataset.v); else if (a.dataset.id && !D.cases[r]) preview(byId[a.dataset.id], im); else if (valid(r)) travel(r, im, true, a.dataset.at);
});
if (fine && !calm && D.look.trail) aurora.start(); body.classList.toggle('noln', !D.look.lines);
/* 1 Jan 2027 07:39: the four words on About, each brings its own text; nothing moves but the text itself */

if (fine) document.addEventListener('pointerover', (e) => { const h = e.target.closest?.('a,button,.says figure,.abt .pic'); if (h && !h.contains(e.relatedTarget)) sound.tick(); });
let rw = innerWidth; addEventListener('resize', () => { if (touch && innerWidth === rw) return; rw = innerWidth; soon(); }); new ResizeObserver(soon).observe(root);

/* ---------- start ---------- */

(async () => {
  history.scrollRestoration = 'manual'; if (GL.ready) { layer = new GL.PageLayer($('#page-gl')); }
  const r = routeNow(), load = $('#load'); load.replaceChildren(); grid(); requestAnimationFrame(() => load.classList.add('on'));
  /* the loader: js/gate.js, a bar that fills */
  let again = false; try { again = !!sessionStorage.getItem('mp-in'); sessionStorage.setItem('mp-in', '1'); } catch {} /* the bar only at the first page of a visit; after that the site opens at once, with the same water (30 Dec, the user) */
  const gate = again ? null : new Gate(load, calm); let there = 0; const got = () => there++, big = r === 'home' ? `/img/reel-poster${phone.matches ? '-m' : ''}.webp` : r === 'about' ? L(D.about.portrait) : null;
  if (big) { const i = new Image(); i.onload = i.onerror = got; i.src = big; } else got(); document.fonts.load('500 40px "Chambal Sans"').catch(() => {}).finally(got);
  const shown = gate ? gate.play(() => .3 + .7 * there / 3) : wait(150); await new Promise((y) => setTimeout(y, 60)); await mount(r); got(); await shown;
  requestAnimationFrame(frame); for (let i = 0; i < 3; i++) await new Promise((y) => requestAnimationFrame(y)); /* the page's own 3D gets ready while the loader still covers it */
  load.classList.add('out'); body.classList.add('go'); body.classList.remove('lock'); measure(); if (calm || !GL.ready) await wait(gate ? 300 : 0); else { const w = veil(load), to = sheetInk(); w.start([255, 255, 255]); w.rise(1); load.style.background = 'none'; gate?.c.remove(); await run(gate ? 320 : 160, (k) => w.tint(to.map((v) => 255 + (v - 255) * k))); await surface(w); } gate?.end(); load.remove();
})();

/* ---------- "Let's work together": the visitor's pointer becomes a cursor with a name tag, as in Figma; outside the section it is the normal one ---------- */
if (fine) {
  const fig = document.createElement('div'); fig.id = 'fig'; fig.setAttribute('aria-hidden', 'true'); fig.innerHTML = `<span><svg viewBox="0 0 24 24"><path d="M4.687 5.249A1 1 0 0 1 6.006 4.003L18.353 8.941A1 1 0 0 1 18.404 10.776L13.53 13.046A1 1 0 0 0 13.046 13.53L10.858 18.228A1 1 0 0 1 9.003 18.124Z"/></svg><b>${esc(D.site.together.cursor)}</b></span>`; body.append(fig);
  const tagb = $('b', fig), name = tagb.textContent; let x = 0, y = 0, bx = 0, by = 0, on = false, seen1 = false;
  const look1 = () => { const h = seen1 && document.elementFromPoint(x, y), s = !h?.closest?.('.yard button,.board') && h?.closest?.('.tog'), a = s && h.closest('a'); if (!!s !== on) { on = !!s; fig.classList.toggle('on', on); $('.tog')?.classList.toggle('fg', on); if (on) { bx = x; by = y; requestAnimationFrame(draw); } } if (on) { const t = a ? D.site.together.tag || name : name; if (tagb.textContent !== t) tagb.textContent = t; } };
  const draw = () => { if (!on) return; look1(); const k = calm ? 1 : .24; bx += (x - bx) * k; by += (y - by) * k; fig.style.transform = `translate(${x}px,${y}px)`; tagb.style.transform = `translate(${20 + bx - x}px,${20 + by - y}px)`; requestAnimationFrame(draw); };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; seen1 = true; look1(); }, { passive: true });
  addEventListener('scroll', () => { if (!on) look1(); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { seen1 = false; look1(); });
}

/* ---------- scroll bar: one bar, full at the top of the page, it empties as you go down. Drag it or click anywhere on it ---------- */
if (fine) {
  const rail = document.createElement('div'); rail.id = 'rail'; rail.setAttribute('aria-hidden', 'true'); rail.innerHTML = '<i><u></u></i>'; body.append(rail);
  const bar = rail.firstChild, fill = bar.firstChild; let p = 0, drag = false, was = '';
  const end = () => document.documentElement.scrollHeight - innerHeight;
  const go = (e) => { const r = bar.getBoundingClientRect(), y = clamp((e.clientY - r.top) / r.height) * end(); gliding = false; cur = goal = y; scrollTo(0, y); };
  const off = () => { drag = false; rail.classList.remove('on'); };
  rail.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; rail.setPointerCapture(e.pointerId); rail.classList.add('on'); go(e); sound.click(); });
  rail.addEventListener('pointermove', (e) => { if (drag) go(e); }); rail.addEventListener('pointerup', off); rail.addEventListener('pointercancel', off);
  const draw = () => {
    const max = end(); rail.hidden = max < 40; const q = clamp(scrollY / Math.max(1, max)); p += (q - p) * (calm ? 1 : .22); if (Math.abs(q - p) < .0004) p = q;
    const key = (p * 100).toFixed(2); if (key !== was) { was = key; fill.style.transform = `translateY(${key}%)`; }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ---------- the owner's dashboard: opened by a secret row of clicks on the name in the corner (js/dash.js) ---------- */
const desk = async () => {
  if ($('#dash') || $('.dnote')) return; menu(false); const n = document.createElement('p'); n.className = 'dnote'; n.setAttribute('role', 'status'); n.textContent = 'Opening the dashboard…'; document.body.append(n);
  let why = 'The dashboard did not load. Reload the page and try again.'; try { why = await (await import('./dash.js')).open({ sound, routes: () => here }); } catch { /* the line above says it */ } if (!why) return n.remove(); n.textContent = why; setTimeout(() => n.remove(), 9000);
};
openers($('.brand'), desk);
paths(document.body); if (location.hash && location.hash !== '#dashboard' && routeNow() !== '404') keepAt(history.state, '', pathOf(routeNow()));
/* the same by address: …#dashboard. It still opens for the owner only (js/dash.js asks for the owner's Google account) */
{ const ask = () => { if (location.hash !== '#dashboard') return; const wait = setInterval(() => { if (!body.classList.contains('go')) return; clearInterval(wait); desk(); }, 150); }; ask(); addEventListener('hashchange', ask); }
