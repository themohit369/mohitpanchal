import * as aurora from './aurora.js';
import { Rock } from './rock.js';
import { under } from './under.js';
import { list, listPlay } from './list.js';
import { talk, talkHtml, talkTabs } from './talk.js';
import { setup as inspector } from './inspect.js';
import { glass } from './glass.js';
import { steady } from './steady.js';
import * as mark from './mark.js';
import { veil } from './veil.js';
import { words as wordsAt } from './near.js';
import { Gate } from './gate.js';
import D, { hexNum, own, openers } from './live.js';
import { sound, LOUD } from './sound.js';
import * as GL from './gl.js';
import { Parts } from './parts.js';
import { Path, LINES, HIGH, END } from './wall.js'; /* kept versions: './astra.js' (tunnel of rings), './brain.js' (room of black tiles, brain of ice, nerves), './path.js' (the same with a brain of glass, black and white), './into.js' (tunnel), './mind.js' (skull, gold, serpents), './deep.js' (star to particle in colour) */
import { Roll, lostPage } from './roll.js'; /* the shadow before 28 Dec 13:40: { Shade, lostPage } from './shade.js'; the hungry zero before 28 Dec 05:50: { Zero, lostPage } from './zero.js'; the ice before 28 Dec 05:35: { Frost, lostPage } from './frost.js'; the cube before 28 Dec: { Cube, lostPage } from './cube.js' */
import VERS from './versions.js';
import { pathOf, routeAt, titleOf, seenPage } from './routes.js';
let heroName = null; /* the name on the home page, where the loader puts its own */

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), { touch, calm } = GL, fine = !touch;
const L = (n) => (own(n) ? n : (Math.min(innerWidth, screen.width) < 700 ? '/img/m/' : '/img/l/') + n), /* phones get lighter pictures */ S = (n) => (own(n) ? n : '/img/s/' + n), RESUME = D.links.resume;
const root = $('#view'), body = document.body, EASE = 'cubic-bezier(.16,1,.3,1)';

/* ---------- templates ---------- */
const AR = '<svg class="ar" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11l8-8M4.500 3H11v6.500" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 11l8-8M4.500 3H11v6.500" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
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
const face = (q) => (q.avatar ? `<img src="${S(q.avatar)}" alt="" width="56" height="56" loading="lazy" data-n="${esc(initials(q.name))}">` : `<i class="nm" aria-hidden="true">${esc(initials(q.name))}</i>`) + `<span>${[q.role, q.company].filter(Boolean).map(esc).join('<br>')}</span>`;
/** Four lines for the flight through the work: the hand made break if the sentence is still the same, else an even one. */
const flyLines = (t) => {
  const own = ['I believe great products happen', 'when clarity, systems,', '& human intuition', 'work together.']; if (own.join(' ') === t) return own;
  const w = t.split(/\s+/), out = []; let left = t.length; for (let i = 0; i < 4 && w.length; i++) { const want = left / (4 - i); let l = w.shift(); while (w.length && (i === 3 || l.length + w[0].length / 2 < want)) l += ' ' + w.shift(); out.push(l); left -= l.length + 1; } return out;
};
/** Work as a grid of pictures or as a list. The grid is what a visitor meets first; the choice holds while they stay. */
const evenWork = () => { const l = (D.homeTiles || D.homeWork).map((id) => byId[id]).filter(Boolean); if (l.length % 2) { const n = D.projects.find((p) => !l.includes(p)); if (n) l.push(n); } return l; };
const tile = (p) => `<a class="tile" href="#${D.cases[p.case] ? p.case : 'preview'}" data-id="${p.id}">${pic(p.img, p.alt)}<span class="cp"><strong>${AR}<span>${esc(p.title)}</span></strong><span>${esc(p.category)}</span></span></a>`;
/** Experience: an open list, years on the left and the work on the right; the lines draw themselves on scroll. */
/** "Present" at the end of the period means the job is running; nothing else has to be set by hand. */
const running = (r) => /present|now|current/i.test(r.period.split(/[–—-]/).pop()), lamp = (r) => `<span class="st1${running(r) ? ' now' : ''}"><i></i>${running(r) ? 'Current' : 'Past'}</span>`;
const jobText = (h) => `${h.lead ? (h.href ? ext(h.href, h.lead) : `<b>${esc(h.lead)}</b>`) + ' ' : ''}${esc(h.text)}`;
/* newest first: the running job, then by the date a job ended */
const when = (r) => { if (running(r)) return Infinity; const d = Date.parse(`1 ${String(r.period).split(/[–—-]/).pop().trim()}`); return Number.isNaN(d) ? 0 : d; };
D.roles.sort((a, b) => when(b) - when(a) || 0);
/** Two round arrows, back and forward. */
const arrows = (what) => `<div class="ar2">${[['Previous', 'M10 3L5 8l5 5'], ['Next', 'M6 3l5 5-5 5']].map(([t, p]) => `<button type="button" aria-label="${t} ${what}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${p}"/></svg></button>`).join('')}</div>`;
const roles = () => `<section class="sec exp"><div class="hd">${H('h2', 'Experience')}<div class="hr">${pill(RESUME, 'Resume', 'dark bl')}</div></div><div class="fan">${D.roles.map((r, i) => `<button type="button" class="xc" data-job="${i}" data-c="${i && i === D.roles.length - 1 && i % 3 === 0 ? 1 : i % 3}" aria-label="${esc(`${r.role}, ${r.company}, ${r.period}${running(r) ? ', current job' : ''}. Read more`)}"><span class="xi"><span class="yr">${esc(r.period)}${lamp(r)}</span><b class="ro">${esc(r.role)}</b><b class="co">${esc(r.company)}</b><span class="tx">${esc([r.highlights[0]?.lead, r.highlights[0]?.text].filter(Boolean).join(' '))}</span><span class="mo">Read more<i></i></span></span></button>`).join('')}</div>${arrows('job')}`;
/** Proof in numbers: one row, "{projects}" counts itself. */
const facts = (l) => (l?.length ? `<dl class="nums">${l.map((f) => `<div${f.wide ? ' class="wide"' : ''}><dt>${esc(f.label)}</dt><dd>${esc(f.value.replace('{projects}', D.projects.length))}</dd></div>`).join('')}</dl>` : '');
/** The end of a case study leads on to the next one. */
const nextCase = (c) => { const n = D.cases[c.nextSlug]; return n ? `<section class="sec"><a class="nxc" href="#${n.slug}"><span><span class="lb">Next project</span><strong>${esc(n.title)}</strong></span>${pic(n.heroImage.img, n.heroImage.alt)}</a></section>` : ''; };
/** The invitation above the footer, on every page. */
const letters = (t) => t.split(' ').map((w) => `<span>${[...w].map((c) => `<i data-c="${esc(c)}">${esc(c)}</i>`).join('')}</span>`).join(' ');
const together = () => { const t = D.site.together; return t ? `<section class="tog"><div class="yard"><div class="top2"><p>${esc(t.lead)}<span class="hint" aria-live="polite">${esc(t.hint)}</span></p></div><h2 aria-label="${esc(t.title)}"><b aria-hidden="true">${letters(t.title)}</b></h2><div class="two1">${talkHtml(t, esc, AR)}</div></div></section>` : ''; };
/** A wrong address: 4, a cube to solve and 4. */
const lostHtml = () => lostPage(pill('#home', 'Back to home'), pill('#work', 'See my work'));

/** The book: a real volume that turns with the scroll and the pointer and opens when you reach for it. */
const book = () => { const b = D.book; return b ? `<section class="sec" id="book"><div class="tome"><div class="tm-in"><div class="tm-leaf"><div class="tm-cov" aria-hidden="true"><img src="${S(b.cover)}" alt="" loading="lazy" decoding="async"></div><div class="tm-back"><div class="tm-page"><p>${esc(b.status)}</p><h2>${esc(b.title)}</h2><p>${esc(b.author)}</p></div></div></div>
  <div class="tm-half"><div class="tm-page"><blockquote>${esc(b.quote)}</blockquote><div><p>${esc(b.text)}</p>${b.preview ? `<div class="cta">${pill(b.preview.replace(/^\/(?=[\w-]+\.pdf$)/, ''), 'Read preview edition', 'dark')}</div>` : ''}</div></div></div></div></div></section>` : ''; };
/** Questions: one is open at a time, the words of the answer glide in. */
const faq = () => { const f = D.faq; return f?.list.length ? `<section class="sec faq">${H('h2', f.title)}<div>${f.list.map((q, i) => `<article${i ? '' : ' class="on"'}><h3><button type="button" aria-expanded="${!i}" aria-controls="faq${i}"><i></i><span>${esc(q.q)}</span></button></h3><div id="faq${i}"${i ? ' inert' : ''}><p>${esc(q.a)}</p></div></article>`).join('')}</div></section>` : ''; };
const REEL = `<button type="button" class="sr0" aria-label="Play showreel"><svg class="ring" viewBox="0 0 128 128" aria-hidden="true"><path id="arc" d="M64 64m-46.500 0a46.500 46.500 0 1 1 93 0a46.500 46.500 0 1 1-93 0" fill="none"/><text><textPath href="#arc" textLength="284" lengthAdjust="spacing">PLAY SHOWREEL • PLAY SHOWREEL • </textPath></text></svg><svg viewBox="0 0 128 128" aria-hidden="true"><path class="tri" d="M56.500 50.800c0-1.900 2-3.100 3.700-2.100l19.300 11.400c1.600.9 1.600 3.200 0 4.200L60.200 75.700c-1.600 1-3.700-.2-3.700-2.100z" transform="translate(0 2)"/></svg></button>`;
const NAMES = { 404: 'Page not found', home: 'Home', work: 'Work', about: 'About', laws: 'Laws of UX', atomic: 'Atomic Design', legal: 'Legal notice', privacy: 'Privacy policy', versions: 'Versions' };
const nameOf = (r) => NAMES[r] || D.cases[r]?.title || 'Home';
const NEXT = { home: 'work', work: 'about', about: 'laws', laws: 'atomic', atomic: 'home', legal: 'privacy', privacy: 'home', versions: 'work' };

/** One section made in the dashboard. */
const extra = (x) => { const b = x.button && x.href ? pill(x.href, x.button, 'dark') : '', img = x.img ? pic(x.img, x.alt, 'full') : '', head = x.heading ? H('h2', x.heading) : '', text = (x.text || '').split(/\n+/).filter(Boolean).map((t) => `<p class="mid2">${esc(t)}</p>`).join('');
  if (x.kind === 'big') return `<section class="sec say own">${H('p', x.heading || x.text || '', 'huge')}${b}</section>`;
  if (x.kind === 'image') return `<section class="sec own one">${head}${img}${text}${b}</section>`;
  if (x.kind === 'both') return `<section class="sec own abt"><div class="ph">${img}</div><div>${head}${text}${b}</div></section>`;
  return `<section class="sec own txt1">${head}<div>${text}${b}</div></section>`; };
const parts = (page, list) => list.map(([k, html]) => (k && D.show[page]?.[k] === false ? '' : html) + (k ? D.extra.filter((x) => x.page === page && x.after === k).map(extra).join('') : '')).join('');

const PAGES = {
  home: () => parts('home', [['hero', `
  <section class="hero">
    <div class="stage" id="stage"><canvas aria-hidden="true"></canvas><h1 class="sr">${esc(D.site.name)}</h1><a class="win" href="#work" aria-label="${esc(D.hero.workSectionCta)}"></a></div>${D.look.reel && D.site.showreel ? REEL : ''}
    <div class="ttl"><p class="av"><i></i>${esc(D.hero.availability)}</p><p class="big2">${D.hero.heroLines.map(esc).join(' <br>')}</p></div><div class="con"><p>Connect with me</p>${D.links.social.map((l) => ext(l.href, l.name, 'sl')).join('')}</div><p class="pl">${esc(D.hero.place)}</p>
  </section>
  `], ['', '<div class="ribbon">'], ['lead', `<section class="sec lead"><div>${H('p', D.hero.heroLead, 'big3')}${D.show.home.numbers === false ? '' : facts(D.hero.facts)}</div></section>`], ['reel', `
  <section class="reel"><div class="pin"><canvas aria-hidden="true"></canvas><a class="rc" href="#work" aria-label="${esc(D.hero.workSectionCta)}"><h2 class="r1">${esc(D.site.workHeading)}</h2><span class="r2">${D.projects.length} projects</span><span class="rb0"><span>View all <br>projects</span></span></a></div></section>
`], ['work', `<section class="sec work"><div class="tiles all">${evenWork().map(tile).join('')}</div><div class="mid">${pill('#work', D.hero.workSectionCta, 'dark')}</div></section>`], ['', '</div>'], ['fly', `
  <section class="fly${D.look.fly === 'shapes' ? '' : ' path'}"><div class="pin"><canvas></canvas><h2 aria-label="${esc(D.hero.aboutTeaser.heading)}">${flyLines(D.hero.aboutTeaser.heading).map((t) => `<span aria-hidden="true">${t.split(' ').map((w) => `<b>${esc(w)}</b>`).join(' ')}</span>`).join('')}</h2></div></section>
`], ['about', `<section class="sec abt"><div class="ph">${pic(D.about.portrait, D.about.portraitAlt, 'sq')}</div><div><p class="mid2">${esc(D.hero.aboutTeaser.body)}</p>${pill('#about', D.hero.aboutTeaser.cta, 'dark')}</div></section>
`], ['roles', roles() + '</section>'], ['tools', `<section class="sec tools"><div class="hd">${H('h2', D.site.toolsHeading)}<div class="tabs2" role="group" aria-label="${esc(D.site.toolsHeading)}">${['All', ...D.tools.map((t) => t.name)].map((n, i) => `<button type="button" aria-pressed="${!i}" data-g="${i - 1}">${esc(n)}</button>`).join('')}</div></div>
    <div class="pile" id="pile" style="--n:${D.tools.reduce((n, g) => n + g.tools.length, 0)}"><canvas aria-hidden="true"></canvas><ul>${D.tools.flatMap((g, i) => g.tools.map((t) => `<li data-g="${i}">${esc(t)}</li>`)).join('')}</ul></div></section>
`], ['quotes', `${D.quotes.length ? `<section class="says"><div class="sec">${H('h2', D.site.quotesHeading)}</div><div class="row" tabindex="0" aria-label="${esc(D.site.quotesHeading)}">${D.quotes.map((q, i) => `<figure data-q="${i}" data-c="${i && i === D.quotes.length - 1 && i % 3 === 0 ? 1 : i % 3}"><b class="pk">${esc(q.name)}</b><blockquote>${esc(q.quote)}</blockquote><figcaption>${face(q)}</figcaption></figure>`).join('')}</div></section>` : ''}`]]),

  404: lostHtml,
  work: () => parts('work', [['top', `<section class="sec top1">${H('h1', 'Work', 'huge')}<p class="big3 i">${esc(D.site.workIntro)}</p></section>`], ['work', `
    <section class="sec work"><div class="tabs2 stick" role="group" aria-label="Filter">${[['', 'All'], ...D.groups.map((g) => [g.id, g.title])].map(([id, t], i) => `<button type="button" aria-pressed="${!i}" data-f="${id}">${esc(t)}<sup>${id ? D.projects.filter((p) => p.group === id).length : D.projects.length}</sup></button>`).join('')}</div><div class="tiles all">${D.projects.map(tile).join('')}</div></section>`]]),

  about: () => { const a = D.about; return parts('about', [['top', `<section class="sec top1">${H('h1', a.headline, 'huge')}</section>`], ['story', `
    <section class="sec abt"><div class="ph">${pic(a.portrait, a.portraitAlt, 'sq')}</div><div>${a.intro.map((t) => `<p class="mid2">${esc(t)}</p>`).join('')}${a.story.map((t) => `<p>${esc(t)}</p>`).join('')}<div class="cta">${pill('mailto:' + D.links.email, "Let's talk", 'dark')}${pill(RESUME, 'Resume')}</div></div></section>`], ['say', `<section class="sec say">${H('p', a.statement, 'huge')}</section>`], ['services', list(H('h2', 'What I can do for you'), D.services, esc)], ['book', book()], ['faq', faq()]]); },

  laws: () => '<div class="guide sec" data-guide="laws"></div>', atomic: () => '<div class="guide sec" data-guide="atomic"></div>',
  legal: () => text('Legal notice', D.legal), privacy: () => text('Privacy policy', D.privacy),
  versions: () => `<section class="sec top1">${H('h1', 'Versions', 'huge')}<p class="big3 i">How this website looked over the years.</p></section><section class="sec work"><div class="tiles all">${VERS.map(([n, t, by]) => `<a class="tile" href="#old" data-v="${n}">${pic(`cover-${n}.webp`, 'Home page of the website, ' + t)}<span class="cp"><strong>${AR}<span>${t}</span></strong><span>${by}</span></span></a>`).join('')}</div></section>`,
};
const text = (t, a) => `<section class="sec top1">${H('h1', t, 'huge')}</section><section class="sec txt">${a.map((b) => `<article><h2 class="h3">${esc(b.title)}</h2><div>${b.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></article>`).join('')}</section>`;
const casePage = (c) => { const k = 'case:' + c.slug, img = (i) => (i?.img ? `<section class="sec">${pic(i.img, i.alt, 'full')}</section>` : ''); return parts(k, [['top', `<section class="sec top1 cs"><a class="lnk back" href="#work">${AR}<span>Back to work</span></a>${H('h1', c.title, 'huge')}${c.meta.length ? `<dl>${c.meta.map((m) => `<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('')}</dl>` : ''}</section>`],
  ['image', img(c.heroImage)],
  ['intro', `<section class="sec csi">${`<p class="big3">${esc(c.intro)}</p>`}<ul class="tagz">${c.outcomeTags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>`],
  ['story', (c.storySteps.length ? `<section class="sec story"><p class="s">${esc(c.storyTitle || '')}</p>${c.storySteps.map((s) => `<article><p class="tg">${esc(s.label)}</p><h2>${esc(s.heading)}</h2><p>${esc(s.body)}</p></article>`).join('')}</section>` : '') + img(c.storyImage)],
  ['outcome', (c.outcomeHeading || c.outcomeBody || c.facts?.length ? `<section class="sec story"><article><p class="tg">${esc(c.outcomeTitle || 'Reflection')}</p><h2>${esc(c.outcomeHeading)}</h2><p>${esc(c.outcomeBody)}</p>${facts(c.facts)}</article>${c.closingLine ? `<p class="huge">${esc(c.closingLine)}</p>` : ''}</section>` : '') + img(c.outcomeImage)]]) + nextCase(c); };

/* the picture that stands for a page in the next page section */
const LINE = (d) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2">${d}</svg>`;
const ART = {
  laws: LINE([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="${83 + (i % 4) * 62}" y="${59 + Math.floor(i / 4) * 62}" width="48" height="48" rx="8"${i === 6 ? ' fill="#fff"' : ''}/>`).join('')),
  atomic: LINE('<rect x="90" y="40" width="220" height="220" rx="16"/><rect x="118" y="96" width="164" height="136" rx="14"/><rect x="146" y="138" width="108" height="66" rx="12"/><circle cx="200" cy="171" r="16" fill="#fff"/>'),
  privacy: LINE('<path d="M110 90h180M110 125h180M110 160h180M110 195h110"/>'),
};
const cover = (r) => { const p = D.projects.find((x) => x.case === r), n = r === 'home' ? D.site.heroImage : r === 'about' ? D.about.portrait : r === 'work' ? byId[D.homeWork[0]].img : p?.img; return n ? `<img src="${L(n)}" alt="" loading="lazy" decoding="async">` : ART[r] || ART.privacy; };
const foot = (next, label) => `<footer id="foot"><div class="ft"><i class="glow" aria-hidden="true"></i><div class="hey"><h2 class="sr">${esc(D.site.footerHeading)}</h2><canvas aria-hidden="true"></canvas></div>
  <div class="fc"><div><button class="mail" type="button" style="--len:${D.links.email.length}" aria-label="Copy email address ${D.links.email}">${D.links.email}<span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.500 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg><em aria-live="polite">Copy</em></span></button><div class="cta">${pill('mailto:' + D.links.email, "Let's talk", 'white')}${D.links.contra ? pill(D.links.contra, 'Contra', 'ctr').replace('<span', '<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M8.53257 4.1249C7.3761 5.8885 5.86224 7.39707 4.09025 8.54825C2.83892 9.4038 1.46713 10.0996 0.00488281 10.6031V11.0068H11.0004V0.0055542H10.6134C10.1069 1.47971 9.40224 2.86386 8.53213 4.1249H8.53257ZM12.9974 0.0055542V11.054H23.9942V10.6503C22.5324 10.1468 21.1615 9.45101 19.9089 8.59546C18.1386 7.44428 16.6234 5.93571 15.467 4.17211C14.5876 2.89783 13.8772 1.4978 13.3694 0.0055542H12.9974ZM23.9942 12.946H12.9974V23.9945H13.3694C13.8772 22.5027 14.5872 21.1022 15.467 19.8279C16.6234 18.0643 18.1391 16.5557 19.9089 15.4046C21.1615 14.5486 22.5324 13.8532 23.9942 13.3497V12.946ZM11.0008 23.9945V12.9932H0.00532404V13.3969C1.46713 13.9004 2.83936 14.5962 4.09069 15.4518C5.86224 16.6029 7.3761 18.112 8.53301 19.8751C9.40312 21.1362 10.1073 22.5199 10.6143 23.994H11.0013L11.0008 23.9945Z"/></svg><span') : ''}</div></div>
  <ul>${[...D.links.social, ...D.links.footer].map((l) => `<li>${ext(l.href, l.name, '')}</li>`).join('')}</ul><ul class="lg"><li><a href="#laws">Laws of UX${AR}</a></li><li><a href="#atomic">Atomic Design${AR}</a></li><li><a href="#legal">Legal notice${AR}</a></li><li><a href="#privacy">Privacy policy${AR}</a></li><li><a href="#versions">Versions${AR}</a></li><li><a href="#404">404 page${AR}</a></li></ul></div><p class="dsk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/></svg>Best viewed on desktop for the full experience.</p></div></footer>`;

/* ---------- scroll ---------- */
let room = null, byWheel = false, cur = 0, goal = 0, vel = 0, maxY = 0, gliding = false, layer, stops = [], here = '', busy = false;
/** 12 columns with 24px between them (n of them are `span(n)` wide), 8 point steps for heights: picks the sizes and puts the first letter of each heading exactly on its line. */
let col = 0; const span = (n) => col * n + 24 * (n - 1);
const grid = () => {
  const W = document.documentElement.clientWidth, big = W > 820, u = big ? Math.floor((W - 32) / 29 / 8) * 8 : 24, r = document.documentElement.style, c = big ? Math.floor((W - 48 - 11 * 24) / 12) : 0, wide = big ? c * 12 + 11 * 24 : Math.floor((W - 24) / u) * u;
  r.setProperty('--u', u + 'px'); r.setProperty('--pad', Math.floor((W - wide) / 2) + 'px'); if (big) r.setProperty('--c', c + 'px'); col = c; return u;
};
const ink = document.createElement('canvas').getContext('2d');
const snap = () => {
  const u = grid();
  $$('.hero,.reel,.fly').forEach((e) => { e.style.height = ''; e.style.height = Math.round(e.offsetHeight / u) * u + 'px'; });
  $$('.top1 .huge,.guide .big,.say .huge,h2[data-w],.big3[data-w],body.phone .fly h2,.tm-page h2').forEach((e) => { const c = getComputedStyle(e); ink.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; e.style.marginLeft = ink.measureText(e.textContent.trim()[0]).actualBoundingBoxLeft + 'px'; });
};
/** Phones: big lines fill the width. The type grows until one more pixel would need another line. */
let fitW = 0; const fit = () => {
  const W = innerWidth, all = $$('.reel .r1,.say .huge'); if (W > 820) { if (fitW) all.forEach((e) => { e.style.removeProperty('font-size'); e.style.removeProperty('margin-left'); delete e.dataset.fit; }); fitW = 0; return; }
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
  const q = $('blockquote', f), c = $('figcaption', f), n = $('.pk', f), s = getComputedStyle(q), lh = parseFloat(s.lineHeight), pad = parseFloat(getComputedStyle(f).paddingTop) * 2;
  const room = f.clientHeight - pad - n.offsetHeight - parseFloat(s.marginTop) - c.offsetHeight - 16, all = Math.floor(room / lh); let more = $('.more', f);
  q.style.setProperty('--n', 99); const long = Math.round(q.scrollHeight / lh) > all; q.style.setProperty('--n', Math.max(1, long ? Math.floor((room - 48) / lh) : all));
  if (long && !more) { more = document.createElement('button'); more.type = 'button'; more.className = 'more'; more.textContent = 'Read more'; if (f.ariaHidden === 'true') more.tabIndex = -1; q.after(more); } else if (!long) more?.remove();
});
let trimW = 0;
const measure = () => { grid(); if (trimW !== innerWidth) { trimW = innerWidth; trim(); } fit(); snap(); maxY = document.documentElement.scrollHeight - innerHeight; layer?.measure(); marks.forEach((m) => { m.lay?.(); const r = m.el.getBoundingClientRect(); m.top = r.top + scrollY; m.h = r.height; }); };
let mt; const soon = () => { clearTimeout(mt); mt = setTimeout(measure, 60); };
/* The picture before "Selected work" is bent while it opens. Nobody may come to rest in between:
   the wheel is never held back; only when a scroll runs out inside this stretch it glides on by itself. */
const LOW = 88; /* phones: the menu bar at the bottom covers this much */
let rush = 0, halt = 0, dir = 1, still = 0, held = false, wheel = 0, pace = 0, restTo = 0, restEnd = 0 /* until then the page rests at the open book */;
const bend = () => {
  const m = marks.find((x) => x.el.matches('.reel')); if (!m || calm) return null; const H = innerHeight;
  if (innerWidth > 820) { const t = m.top + parseFloat(getComputedStyle(m.el).paddingTop); return [t, t + H * .6]; }
  const r = $('.rc', m.el).getBoundingClientRect(), t = r.top + scrollY; return [t + r.height + LOW - H, t + (r.height - H) / 2];
};
const rushTo = (z, end = 0) => { rush = dir; halt = end; const y = Math.round(dir > 0 ? z[1] : z[0]); if (touch) scrollTo({ top: y, behavior: 'smooth' }); else { cur = scrollY; goal = clamp(y, 0, maxY); gliding = true; } };
const inside = (z, y) => z && y > z[0] + 2 && y < z[1] - 2;
['pointerdown', 'touchstart'].forEach((k) => addEventListener(k, () => { held = true; rush = 0; }, { passive: true, capture: true }));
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
  if (d > 0 && performance.now() < restTo) return; if (d < 0) restTo = 0;
  if (!d) return; wheel = performance.now(); byWheel = true; way = Math.sign(d);
  if (rush && gliding && Math.sign(d) === rush) { goal = halt ? Math.min(goal + d * .6, halt) : clamp(goal + d * .6, 0, maxY); return; } /* already on its way: the wheel only adds to it */
  rush = halt = 0; if (!gliding) cur = goal = scrollY; goal = gate(clamp(goal + d, 0, maxY), d); gliding = true;
}, { passive: false });
const clear = () => {}; /* 28 Dec 03:58, user: nothing is cleared away round the corner name any more (it looked like a box behind it); the name inverts over whatever lies under it. Before: under($('.brand'), root) */
let look = 0; function menuTone(now) {
  if (now - look < 90) return; look = now; const low = innerHeight - 44; body.classList.toggle('menu-dark', ['.ft', '.pile'].some((q) => { const r = $(q)?.getBoundingClientRect(); return !!r && r.top < low && r.bottom > low; }));
  { const r = $('.brand').firstElementChild.getBoundingClientRect(); body.classList.toggle('under1', wordsAt(r.left, r.top - 14, r.left + 150, r.top + 58)); } /* words pass under the corner name: it goes, and comes back on free ground (30 Dec, the user) */
  /* phones: near the end of the page the showreel button makes room for the words */
  const f = innerWidth < 821 && out && $('.tog')?.getBoundingClientRect(), away = !!f && f.top < innerHeight - 170; tag1.classList.toggle('away', away); tag1.inert = !out || away;
}
if (fine) addEventListener('pointermove', (e) => body.classList.toggle('nb', e.clientY > innerHeight - 110), { passive: true });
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
/* ---------- one loop for everything ---------- */
let marks = [], old = performance.now(), oldY = 0;
function frame(now) {
  if ($('#dash')?.open) { old = now; requestAnimationFrame(frame); return; } /* nothing is drawn behind the dashboard */
  const dt = Math.min(.1, (now - old) / 1000) || .016, t = now / 1000; old = now;
  if (gliding && !rush && now - wheel > 90 && Math.abs(goal - cur) < 90) { const z = bend(); if (inside(z, goal)) rushTo(z); }
  if (gliding) { const v = (goal - cur) * (1 - Math.exp(-dt * (rush ? 3.4 : 6.5))); pace = rush ? pace + (v - pace) * (1 - Math.exp(-dt * 7)) : v; cur += pace; if (Math.abs(goal - cur) < .4) { cur = goal; gliding = false; rush = halt = 0; pace = 0; } scrollTo(0, cur); }
  autoplay(now, dt);
  /* while the tunnel is open the page stays inside its section, whatever moves it (wheel, keys, scroll bar): at either end it waits the moment the tunnel needs to close into the stone, then it goes on. So the stone is never left behind */
  if (room && room.v.open && !calm && !room.v.far) { const y0 = scrollY; if (oldY >= room.top - 2 && oldY <= room.end + 2 && (y0 < room.top || y0 > room.end)) { const to = clamp(y0, room.top, room.end); cur = to; pace = 0; if (gliding) { if (byWheel) goal = clamp(goal, to - innerHeight * .4, to + innerHeight * .4); } /* a click in the menu still arrives where it leads, only after the stone has closed */ else goal = to; scrollTo(0, to); } }
  const y = scrollY; vel = (y - oldY) * (.0166 / dt);
  if (Math.abs(y - oldY) > .5) { dir = Math.sign(y - oldY); still = 0; } else if (!gliding && !held && !body.classList.contains('lock') && (still += dt) > .12) { still = 0; const z = bend(); if (inside(z, y)) rushTo(z); }
  oldY = y;
  let depth = 0;
  for (const m of marks) { const p = (y - m.top + innerHeight) / (m.h + innerHeight); if (p > -.2 && p < 1.2) { const v = m.fn(clamp((y - m.top) / Math.max(1, m.h - innerHeight)), y - m.top, m); if (m.fly) depth = v; } }
  if (GL.ready) { GL.tick(dt, t); layer?.update(dt, vel); }
  clear(); menuTone(now); tag(dt); aurora.draw(dt, t);
  sound.scroll(Math.abs(vel), depth); wave(t, dt);
  body.classList.toggle('deep', depth > .01); body.classList.toggle('dn', y > 500 && vel > 1 ? true : vel < -1 || y < 200 ? false : body.classList.contains('dn'));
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

let unguide, seen;
let untalk = null, rock = null;
/* phones: no glass cube, and the section with the flying shapes is only its sentence */
const phone = matchMedia('(max-width:820px)'), flat = () => body.classList.toggle('phone', phone.matches); flat();
phone.addEventListener('change', async () => { flat(); if (!phone.matches && !rock && D.look.stone && GL.ready) rock = D.look.stone ? new Rock() : null; if (here) { await mount(here, scrollY); measure(); } });
async function mount(route, y = 0) {
  here = route; rock?.route(route); if (out) { out = false; tag1.inert = true; tag1.classList.remove('on'); } marks = []; room = null; unguide?.(); unguide = null; untalk?.off(); untalk = null; unlab.splice(0).forEach((f) => f()); GL.clearViews(); layer?.clear(); seen?.disconnect();
  const c = D.cases[route], next = c ? c.nextSlug || 'work' : NEXT[route];
  root.innerHTML = `<div class="page p-${c ? 'case' : route}">${c ? casePage(c) : PAGES[route]()}</div>${route === '404' ? '' : together() + foot(next, c ? 'Next project' : 'Next page')}`; body.classList.toggle('nohf', route === '404'); /* the 404 page has no header and no footer */
  if (route !== '404') paths(root); document.title = titleOf(route, c); seenPage(route);
  cur = goal = oldY = 0; gliding = false; scrollTo(0, 0);
  $$('#menu a[data-r],#dock a[data-r]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.r === route));
  const g = $('[data-guide]'); if (g) { const m = await import('../lib/guides.js'); unguide = m.mount(g, g.dataset.guide); await new Promise((r) => setTimeout(r, 60)); const off = steady(g), gone = unguide; unguide = () => { off(); gone?.(); }; }
  if (GL.ready) {
    if (!calm) { const keep = new Set(); $$('img[data-gl]').forEach((i) => { keep.add(i.getAttribute('src')); layer.add(i, i.getAttribute('src')); }); GL.freeTex(keep); }
    const st = $('#stage'); if (st) heroName = new GL.Liquid($('canvas', st), $('.hero'), D.site.name, { urls: D.homeWork.slice(0, 6).map((id) => L(byId[id].img)), win: $('.win', st), low: innerWidth < 700 ? 168 : 188, paper: hexNum(D.look.bg) });
    if ($('.hey')) new GL.Liquid($('.hey canvas'), $('.ft'), D.site.footerHeading, { color: 0xffffff, paper: hexNum(D.look.ink), like: D.site.name });
    const pl = $('#pile'); if (pl) { const p = new GL.Pile($('canvas', pl), pl, D.tools); pl.classList.add('gl'); press('.tools [data-g]', (b) => p.choose(+b.dataset.g)); }
  } else { document.documentElement.classList.add('flat'); press('.tools button', (b) => $$('#pile li').forEach((l) => { l.hidden = +b.dataset.g >= 0 && l.dataset.g !== b.dataset.g; })); }
  scenes(); extras();
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-w],.tile,.says figure,.story article,.txt article').forEach((e) => seen.observe(e));
  $$('[data-w]').forEach((h) => $$('.w>span', h).forEach((w, i) => { w.style.transitionDelay = Math.min(i * 28, 700) + 'ms'; }));
  measure(); if (y) { cur = goal = oldY = clamp(y, 0, maxY); scrollTo(0, cur); }
}
const still0 = () => document.documentElement.classList.contains('insp'); // while Inspect is on nothing drifts away
const unlab = [];
const press = (sel, fn) => $$(sel).filter((b) => b.tagName === 'BUTTON').forEach((b, _, all) => b.addEventListener('click', () => { all.forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b); }));

function scenes() {
  const reel = $('.reel');
  if (reel) {
    glass($('.rb0', reel), $('.rc', reel)); const card = $('.rc', reel), v = GL.ready ? new GL.Reel($('canvas', reel), D.homeWork.map((id) => L(byId[id].img))) : null;
    let q = 0; marks.push({ el: reel, fn: (p, y, m) => {
      const lead = innerWidth < 821 ? 0 : parseFloat(getComputedStyle(reel).paddingTop); y -= lead; p = clamp(y / Math.max(1, m.h - lead - innerHeight));
      const small = innerWidth < 821, B = v?.canvas.getBoundingClientRect(), R = small ? card.getBoundingClientRect() : null, vh = innerHeight;
      const want = small ? clamp((vh - LOW - R.bottom) / ((vh - R.height) * .5 - LOW)) : clamp(y / (vh * .56)); q = calm ? 1 : q + (want - q) * .14; if (q > .998) q = 1;
      if (v && B.width) {
        const pad = small ? R.left - B.left : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')), w = small ? R.width : B.width, h = small ? R.height : B.height, sw = small ? w * .56 : span(6), sh = sw * .75, top = small ? R.top - B.top : 0;
        v.shape(q, [B.width - pad - sw / 2, top + h * (small ? .62 : .44), sw, sh], [B.width / 2, top + h / 2, w, h], small ? 16 : 0); v.canvas.style.clipPath = small && q === 1 ? `inset(${top}px ${pad}px ${B.height - top - h}px round 16px)` : '';
      }
      if (innerWidth < 821) { const r = card.getBoundingClientRect(); card.style.setProperty('--k', clamp((innerHeight * .62 - r.top - r.height / 2) / (innerHeight * .14))); return; } /* phones: a normal picture, the words come in as it reaches the middle */
      const k = clamp(p / .69), e = k * k * (3 - 2 * k), W = document.documentElement.clientWidth, H = innerHeight, pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')), w0 = span(6) / W, h0 = w0 * W * .75 / H;
      card.style.width = W * (w0 + (1 - w0) * e) + 'px'; card.style.height = H * (h0 + (1 - h0) * e) + 'px'; card.style.borderRadius = 28 * (1 - e) + 'px';
      card.style.transform = `translate(${(1 - e) * (W * (1 - w0) / 2 - pad)}px,${(1 - e) * -H * .06}px)`;
      card.style.setProperty('--k', clamp((p - .64) / .1));
    } });
  }
  /* services */
 $$('.sl').forEach((l) => listPlay(l, () => sound.tick()));
  const fly = $('.fly');
  if (fly && !phone.matches) {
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
      ln.forEach((el, i) => { const [s0, s1] = show[i], k = (p - s0) / (s1 - s0), on = k > -.05 && k < 1.02; if (path) { /* in the tunnel the words have their own clock (end of grid.css) */ /* plain: the line is there while its scene is there, straight from the scroll (the timed version with its effects was taken out, 28 Dec 03:52) */ const sp = v?.s ?? p /* the place the picture itself has reached, so words and scene can never part */, o = v?.drawn === i ? 0 /* this line is painted in the scene itself */ : clamp((sp - s0) / .012) * clamp((s1 - sp) / .012); const own = v && v.drawn !== i && v.line(i, el, o) /* drawn in the scene, where it answers the hand (js/type.js) */; el.style.opacity = own ? 0 : o; el.style.visibility = o > 0 && !own ? 'visible' : 'hidden'; return; } el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const f = clamp((k + .05) / (path ? .30 : .16)), o = clamp((1.02 - k) / (path ? .24 : .14)), big = .86 + f * .08 + clamp(k) * .1 + (1 - o) ** 2 * .5; el.style.opacity = Math.min(f, o); if (v) { if (size[i]?.at !== innerWidth) { const t = [...el.children].map((c) => [c.offsetLeft, c.offsetTop, c.offsetLeft + c.offsetWidth, c.offsetTop + c.offsetHeight]); size[i] = { at: innerWidth, w: Math.max(...t.map((c) => c[2])) - Math.min(...t.map((c) => c[0])), h: Math.max(...t.map((c) => c[3])) - Math.min(...t.map((c) => c[1])) }; } if (path) v.words(i, size[i], Math.min(f, o)); else v.box = { w: size[i].w, h: size[i].h, k: Math.min(1, Math.min(f, o) * 1.6), i, el, z: big, on: Math.min(f, o) }; } /* the shapes make room for the words */ /* in the tunnel the words come up out of its depth, word after word, small and soft at first; leaving, they come towards the eye and go out of focus, as if one flew through them */ const f2 = 1 - (1 - f) ** 3, o2 = (1 - o) ** 2; if (path) el.style.opacity = o; el.style.transform = `translate(-50%,-50%) scale(${path ? .8 + .2 * f2 + o2 * .5 : big})`; el.style.filter = path ? (f < 1 || o < 1 ? `blur(${((1 - f) * 12 + o2 * 16).toFixed(1)}px)` : 'none') : o < 1 ? `blur(${(1 - o) * 8}px)` : 'none'; el.style.letterSpacing = path ? `${(-.042 + (1 - f2) * .06 + o2 * .05).toFixed(4)}em` : '';
        const w = el.children; for (let n = 0; n < w.length; n++) w[n].style.opacity = path ? clamp(f * (1 + .45 * (w.length - 1)) - n * .45) : .16 + .84 * clamp((k + .1) * 1.9 * w.length - n); /* the words light up one after the other, like being read */ });
      return a > .6 && p < 1 ? Math.min(1, .35 + Math.sin(p * Math.PI)) * clamp((1 - p) / .06) : 0;
    } });
  }
}
function extras() {
  press('.faq button', (b) => { $$('.faq article').forEach((a) => { const on = a.contains(b) && !a.matches('.on'); a.classList.toggle('on', on); $('button', a).setAttribute('aria-expanded', on); a.lastElementChild.inert = !on; }); });
  press('[data-f]', (b) => {
    const f = b.dataset.f, all = $$('.tiles.all .tile'); $('.tiles.all').animate([{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
    all.forEach((t) => { t.hidden = !!f && byId[t.dataset.id].group !== f; }); layer?.planes.forEach((p) => { p.o = 0; }); measure(); const y = $('.work').getBoundingClientRect().top + scrollY - 20; if (scrollY > y) window.__scrollTo(y);
    $$('.tile').forEach((t) => t.classList.add('in'));
  });
  $$('.sr0').forEach(badge);
  const yard = $('.yard');
  if (yard) {
    const ls = $$('h2 i', yard), run = untalk = talk(yard, D.site.together, { calm, sound, copy, email: D.links.email });
    marks.push({ el: yard, fn: () => {
      run(); if (calm) return 0;
      const r = yard.getBoundingClientRect(), k = clamp((innerHeight - r.top) / Math.min(innerHeight * .9, r.height));
      ls.forEach((l, i) => { const p = clamp(k * 2.4 - .45 - i * .035), q = 1 - (1 - p) ** 3; l.style.transform = p < 1 ? `translateY(${(1 - q) * 130}%) rotate(${(1 - q) * 14}deg)` : ''; }); return 0;
    } });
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
const surface = (w) => { root.animate([{ transform: 'translateY(44px)' }, { transform: 'none' }], { duration: 1300, easing: EASE }); return run(1250, (k) => w.clear(1 - (1 - k) ** 1.9)); };
async function travel(route, from, push = true) {
  const y = push ? 0 : history.state?.y || 0; if (busy || route === here && push) { if (route === here && !busy) go(0); return; } busy = true; menu(false); body.classList.add('lock');
  clearTimeout(kt); if (push) { history.replaceState({ y: Math.round(scrollY) }, ''); history.pushState({}, '', pathOf(route)); } sound.whoosh(true);
  if (from?.getBoundingClientRect().width > 40 && D.cases[route] && !calm) await zoom(route, from);
  else if (calm) await mount(route, y);
  else {
    /* the next page's name in a sheet of water: it rises, the name comes up soft and gets clear, and the water opens in rings on the new page */
    const p = $('p', wipe); p.innerHTML = nameOf(route).split(' ').map((w) => `<span>${esc(w)}</span>`).join(''); water1 ||= veil(wipe); water1.start(sheetInk()); wipe.className = 'on';
    p.animate([{ opacity: 0, filter: 'blur(12px)', transform: 'translateY(36px) scale(1.05)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 800, delay: 380, easing: EASE, fill: 'both' });
    root.animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }], { duration: 950, easing: 'cubic-bezier(.6,0,.4,1)' });
    await run(950, (k) => water1.rise(io(k))); await mount(route, y); await run(420, () => water1.still()); sound.whoosh(false);
    p.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(12px)', transform: 'scale(1.07)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
    await run(220, () => water1.still()); await surface(water1); wipe.className = '';
  }
  body.classList.remove('lock'); busy = false; measure();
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
  const o = { duration: 1050, easing: ease, fill: 'both' }, k = r.width / t.width;
  const move = el.animate([{ transform: `translate(${r.left - t.left}px,${r.top - t.top}px) scale(${k})` }, { transform: 'none' }], o); if (Math.abs(r.height / k - t.height) > 1) el.animate([{ height: r.height / k + 'px' }, { height: t.height + 'px' }], o); /* another shape: cropped on the way, never stretched */
  el.animate([{ borderRadius: 24 / k + 'px' }, { borderRadius: getComputedStyle(h.parentElement).borderRadius }], o);
  veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 200, easing: 'ease-in-out', fill: 'both' }).finished.then(() => veil.remove()); sound.whoosh(false);
  await move.finished; if (p) { p.hold = false; p.o = 1; layer.lastY = -1; } else h.style.opacity = '';
  await wait(120); await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished; el.remove();
}
let skip = false;
/* every step in the browser's history remembers how far down the visitor was; Back and Forward return there */
let kt; addEventListener('scroll', () => { clearTimeout(kt); kt = setTimeout(() => { if (!busy && routeNow() === here) history.replaceState({ y: Math.round(scrollY) }, ''); }, 150); }, { passive: true });
addEventListener('popstate', () => { if (routeNow() !== here) travel(routeNow(), null, false); });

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

/** The preview edition of the book opens inside the site, page under page (js/pages.js holds the words for screen readers). Another file set in the dashboard opens as an ordinary link. */
document.addEventListener('click', async (e) => {
  const a = e.target.closest?.('.tome a.pill'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.getAttribute('href') !== '/the-identity-code-preview-edition.pdf') return; e.preventDefault();
  const words = await import('./pages.js').then((m) => m.default).catch(() => []);
  box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="rdr" tabindex="-1">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<div><img src="/img/book/${n}.webp" width="1408" height="1989" alt="${esc(words[n - 1] || 'Page ' + n)}" decoding="async"${n > 2 ? ' loading="lazy"' : ''}></div>`).join('')}</div>`;
  box.showModal(); body.classList.add('lock'); box.scrollTop = 0; sound.whoosh(true); const host = $('.rdr', box); host.focus({ preventScroll: true });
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
  tag1.id = 'sr1'; tag1.inert = true; tag1.innerHTML = REEL + '<button type="button" class="x1" aria-label="Hide showreel button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>';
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
$('#menu').innerHTML = `<div>${[...['home', 'work', 'about'].map((r) => `<a href="#${r}" data-r="${r}">${NAMES[r]}<i></i></a>`), ...D.links.menu.map((l) => ext(l.href, l.name, '')), `<a href="mailto:${D.links.email}">Contact<i></i></a>`].join('')}</div><div>${D.links.social.map((l) => ext(l.href, l.name, '')).join('')}</div>`;
const burger = $('#burger'), nav = $('#menu');
function menu(o) { if (body.classList.contains('mn') === o) return; body.classList.toggle('mn', o); burger.setAttribute('aria-expanded', o); nav.inert = !o; const s = $('span', burger); s.textContent = s.dataset.t = o ? 'Close' : 'Menu'; }
/** Puts text on the clipboard; the second way is for frames where the browser keeps the first one locked. */
const copy = async (t) => {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* try the older way */ }
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; body.append(a); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* nothing more to try */ } a.remove(); return ok;
};
if (fine) glass($('#dock'), $('#dock'), { id: 'lensd', soft: 5, bend: 46, rim: .4 });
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
  if (!a || !(a.dataset.go || a.hash) || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.protocol === 'mailto:') return; e.preventDefault(); const r = a.dataset.go || a.hash.slice(1), im = $('.tile img', a.parentElement) && $('img', a);
  if (a.dataset.v) older(a.dataset.v); else if (a.classList.contains('tile') && !D.cases[r]) preview(byId[a.dataset.id], im); else if (valid(r)) travel(r, im);
});
if (fine && !calm && D.look.trail) aurora.start(); body.classList.toggle('noln', !D.look.lines);
if (fine) document.addEventListener('pointerover', (e) => { const h = e.target.closest?.('a,button,.says figure,.abt .pic'); if (h && !h.contains(e.relatedTarget)) sound.tick(); });
let rw = innerWidth; addEventListener('resize', () => { if (touch && innerWidth === rw) return; rw = innerWidth; soon(); }); new ResizeObserver(soon).observe(root);

/* ---------- start ---------- */
(async () => {
  history.scrollRestoration = 'manual'; if (GL.ready) { layer = new GL.PageLayer($('#page-gl')); if (!phone.matches) rock = D.look.stone ? new Rock() : null; }
  const r = routeNow(), load = $('#load'); load.replaceChildren(); grid(); requestAnimationFrame(() => load.classList.add('on'));
  /* the loader: js/gate.js, a bar that fills */
  let again = false; try { again = !!sessionStorage.getItem('mp-in'); sessionStorage.setItem('mp-in', '1'); } catch {} /* the bar only at the first page of a visit; after that the site opens at once, with the same water (30 Dec, the user) */
  const gate = again ? null : new Gate(load, calm); let there = 0; const got = () => there++, big = r === 'home' ? L(byId[D.homeWork[0]].img) : r === 'about' ? L(D.about.portrait) : null;
  if (big) { const i = new Image(); i.onload = i.onerror = got; i.src = big; } else got(); document.fonts.load('500 40px "Inter Tight"').catch(() => {}).finally(got);
  const shown = gate ? gate.play(() => .3 + .7 * there / 3) : wait(150); await new Promise((y) => setTimeout(y, 60)); await mount(r); got(); await shown;
  requestAnimationFrame(frame); for (let i = 0; i < 3; i++) await new Promise((y) => requestAnimationFrame(y)); /* the page's own 3D gets ready while the loader still covers it */
  load.classList.add('out'); body.classList.add('go'); body.classList.remove('lock'); measure(); if (calm) await wait(gate ? 300 : 0); else { const w = veil(load), to = sheetInk(); w.start([255, 255, 255]); w.rise(1); load.style.background = 'none'; gate?.c.remove(); await run(gate ? 320 : 160, (k) => w.tint(to.map((v) => 255 + (v - 255) * k))); await surface(w); } gate?.end(); load.remove();
})();

/* ---------- experience: an opened card shows the whole job; the jobs go round in an endless row of cards of one size, moved with the company names, the arrows, the arrow keys, the mouse or a finger ---------- */
const readJob = (i) => {
  const n = D.roles.length, m = n > 1 ? n * Math.ceil(7 / n) : 1; /* enough cards for a very wide screen */
  box.innerHTML = `<button type="button" class="pill" id="x"><span data-t="Close">Close</span><i></i></button><div class="jx" tabindex="-1">${n > 1 ? `<div class="tabs2" role="group" aria-label="Companies">${D.roles.map((r) => `<button type="button">${esc(r.company)}</button>`).join('')}</div>` : ''}<div class="jt">${Array.from({ length: m }, (_, k) => D.roles[k % n]).map((r) => `<article><div class="yr">${esc(r.period)}${lamp(r)}</div>${n > 1 ? `<h2>${esc(r.role)}</h2>` : `<h2>${esc(r.company)}</h2><p class="ro">${esc(r.role)}</p>`}<ul>${r.highlights.map((h) => `<li>${jobText(h)}</li>`).join('')}</ul>${r.tools ? `<p class="s">Tools: ${esc(r.tools)}</p>` : ''}</article>`).join('')}</div>${n > 1 ? arrows('job') : ''}</div>`;
  const host = $('.jx', box), jt = $('.jt', box), cards = [...jt.children], tabs = $$('.tabs2 button', box), [prev, next] = $$('.ar2 button', box), mod = (a, q) => ((a % q) + q) % q;
  let x = i, d = null, dx = 0, far = 0, side = 0, id = 0, old1 = 0, w = 1;
  const put = () => { w = cards[0].offsetWidth + 24; cards.forEach((c, k) => { const o = mod(k - x + dx / w + m / 2, m) - m / 2; c.style.transform = `translateX(${o * w}px)`; c.style.visibility = m > 1 && Math.abs(o) > m / 2 - .6 ? 'hidden' : ''; }); };
  const run1 = (now) => { const dt = Math.min(.05, (now - old1) / 1000); old1 = now; x += (i - x) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(i - x) < .0008) x = i; put(); id = x !== i && box.open ? requestAnimationFrame(run1) : 0; };
  const to = (k) => {
    const c = mod(k, m), t = tabs[c % n]; if (k !== i) { sound.click(); cards[c].scrollTop = 0; } i = k; if (innerWidth <= 820) fit();
    cards.forEach((e, q) => { e.classList.toggle('on', q === c); e.inert = q !== c; }); tabs.forEach((e, q) => e.setAttribute('aria-pressed', q === c % n));
    if (t) { const r = t.parentElement; r.scrollTo({ left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); } if (!id) { old1 = performance.now(); id = requestAnimationFrame(run1); }
  };
  /* the whole job is on the screen without scrolling: the card takes the height the text needs, on a low screen the text gets a little smaller; only a phone, where a long job can't fit, scrolls as one page */
  const fit = () => {
    const st = getComputedStyle(host), bs = getComputedStyle(box), row = [$('.tabs2', box), $('.ar2', box)].filter(Boolean).reduce((a, e) => a + e.offsetHeight + parseFloat(st.rowGap), 0);
    const room = box.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom) - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom) - row, tall = () => { jt.style.height = '0px'; return Math.max(...cards.slice(0, n).map((c) => c.scrollHeight)); };
    let h = 0; for (const z of innerWidth > 820 ? [1, .95, .9, .86, .82] : [1, .94, .88]) { host.style.setProperty('--jz', z); h = tall(); if (h <= room) break; }
    jt.style.height = `${h <= room ? Math.min(room, Math.max(h, 440)) : innerWidth > 820 ? room : Math.max(room, cards[mod(i, m)].scrollHeight)}px`; put();
  };
  const near = (o, q) => to(i + (o > q / 2 ? o - q : o)); /* the short way round */
  prev?.addEventListener('click', () => to(i - 1)); next?.addEventListener('click', () => to(i + 1)); tabs.forEach((t, q) => t.addEventListener('click', () => near(mod(q - i, n), n)));
  host.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && n > 1) { e.preventDefault(); to(i + k); } });
  host.addEventListener('pointerdown', (e) => { if (e.button || n < 2 || e.target.closest('.ar2,.tabs2')) return; d = e.clientX; far = side = 0; });
  host.addEventListener('pointermove', (e) => { if (d === null) return; const v = e.clientX - d; far = Math.max(far, Math.abs(v)); if (!side && far > 6) { side = 1; host.setPointerCapture(e.pointerId); } if (side) { dx = v; put(); } });
  const up = () => { if (d === null) return; d = null; const v = dx; x -= dx / w; dx = 0; if (side) to(Math.abs(v) > 60 ? i - Math.sign(v) * Math.max(1, Math.round(Math.abs(v) / w)) : i); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => host.addEventListener(t, up)); host.addEventListener('dragstart', (e) => e.preventDefault());
  host.addEventListener('click', (e) => {
    if (e.target.closest('.tabs2,.ar2')) return; if (e.detail && far > 6) { e.preventDefault(); e.stopPropagation(); return; }
    const c = cards.findIndex((q) => { const t = q.getBoundingClientRect(); return !q.style.visibility && e.clientX > t.left && e.clientX < t.right && e.clientY > t.top && e.clientY < t.bottom; }); if (e.detail && c >= 0 && c !== mod(i, m)) { e.stopPropagation(); near(mod(c - i, m), m); }
  }, true);
  addEventListener('resize', fit); box.addEventListener('close', () => removeEventListener('resize', fit), { once: true });
  box.showModal(); body.classList.add('lock'); box.scrollTop = 0; sound.whoosh(true); fit(); to(i); host.focus({ preventScroll: true });
  if (!calm) host.animate([{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: EASE });
};
document.addEventListener('click', (e) => { const c = e.target.closest?.('[data-job]'); if (c) readJob(+c.dataset.job); });

/* ---------- "Let's work together": the visitor's pointer becomes a cursor with a name tag, as in Figma; outside the section it is the normal one ---------- */
if (fine) {
  const fig = document.createElement('div'); fig.id = 'fig'; fig.setAttribute('aria-hidden', 'true'); fig.innerHTML = `<span><svg viewBox="0 0 24 24"><path d="M3 3l17 7.200-7.300 2.500L10.200 20z"/></svg><b>${esc(D.site.together.cursor)}</b></span>`; body.append(fig);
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
paths(document.body); if (location.hash && location.hash !== '#dashboard' && routeNow() !== '404') history.replaceState(history.state, '', pathOf(routeNow()));
/* the same by address: …#dashboard. It still opens for the owner only (js/dash.js asks for the owner's Google account) */
{ const ask = () => { if (location.hash !== '#dashboard') return; const wait = setInterval(() => { if (!body.classList.contains('go')) return; clearInterval(wait); desk(); }, 150); }; ask(); addEventListener('hashchange', ask); }
