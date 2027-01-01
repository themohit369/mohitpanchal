/* The pages of the design books and the section of The Identity Code (1 Jan 2027, the user). One layout for all books: name and facts, the book itself, what it says, something to try, what is inside, the other books.
   BUY holds the shop links. A book without a link shows no buy button. 1 Jan 13:42, his words: no prices and no shop links on the site for now. */
const IMG = '/img/books/';
export const BUY = { atomic: '', laws: '', system: '', identity: '' };
export const BOOKS = {
  atomic: { name: 'Atoms to Pages', sub: 'A Study Guide to Atomic Design', pages: 54, example: 'Shelf, an invented library website', whom: 'Designers and front-end engineers',
    alt: 'The book Atoms to Pages, cream and red, lying on more copies of itself', lead: 'Your product has five versions of the same button. Nobody planned it. It happens when a team designs page by page.',
    text: 'Atomic Design is a way out. You build small parts first, give each size a name, and put pages together from them. This guide explains the method in plain words and shows it on screen, step by step.',
    credit: 'Atomic Design was created by Brad Frost in 2013. <a class="lnk" href="https://atomicdesign.bradfrost.com/" target="_blank" rel="noopener">His book is free to read online</a>. This is an independent guide by Mohit Panchal. It is not affiliated with or endorsed by Brad Frost.',
    try: 'Try the whole method yourself', shots: ['The idea on one page', 'Atoms', 'Organisms', 'Pages', 'A page with difficult content', 'Tokens'],
    list: [['The five levels', 'Each one with drawn UI, Figma notes, React code, common mistakes and a small exercise.'], ['Five principles', 'Each one with a worked example.'], ['Daily work', 'Design tokens, naming, responsive layout and accessibility.'], ['The audit', 'How to sort out a messy product, run a library and keep it alive.'], ['Practice', 'A 20-question quiz with answers, a starter checklist, a cheat sheet and a glossary.'], ['The original book', 'A short guide to Brad Frost’s book, chapter by chapter, with links.']] },
  laws: { name: 'Why Screens Work', sub: 'A Study Guide to the Laws of UX', pages: 50, example: 'Matinee, an invented cinema app', whom: 'Designers, students and developers',
    alt: 'The book Why Screens Work, red with one white ball, beside an open copy', lead: 'Look at the cover. You saw the white ball first. Nobody told you to. That is one of the laws in this book.',
    text: 'People group things, skip things, forget things and get tired, and they do it in ways we can predict. This guide explains 31 laws and principles of interface design in plain words, one page each.',
    credit: 'This is an independent guide by Mohit Panchal. It is not connected with or endorsed by the author of the Laws of UX website and book. The explanations, pictures and exercises are my own.',
    try: 'Try the 21 laws yourself', shots: ['Von Restorff Effect', 'How we decide', 'Fitts’s Law', 'How sure are we?', 'One checkout, six laws', 'A ten-minute audit'],
    list: [['21 laws of UX', 'From Proximity and Fitts to Tesler and Occam, almost all with a before and an after.'], ['Ten more principles', 'Feedback, forgiveness, error prevention and others from research and practice.'], ['An honest label', 'Strong evidence, depends, or rule of thumb. It stands on every page.'], ['A ten-minute audit', 'Questions for your own product, and a way to repair one screen in 30 minutes.'], ['Twelve problems', 'Something to practice on, with answers.'], ['A cheat sheet', 'One page to print, a short glossary and the sources.']] },
  system: { name: 'Design Systems Explained', sub: 'A Practical Handbook', pages: 52, example: 'Taskly, an invented task app', whom: 'Small teams and people who work alone',
    alt: 'Two copies of the book Design Systems Explained, black with white buttons', lead: 'Your product has six save buttons and four shades of the same orange. Nobody decided that. It happened one screen at a time.',
    text: 'A design system fixes it, if it stays small enough for people to use. This handbook explains what a design system is in plain words, then gives you a 30-day plan to build one.',
    credit: 'The templates and the code in the book may be used in your own work, including paid work. You can skip the code and still follow everything.',
    try: 'Try a design system yourself', shots: ['The 60-second version', 'The five layers', 'The plan on one page', '15 components', 'States', 'My own website'],
    list: [['What it is', 'Who needs a design system, and when it is better to wait.'], ['The five layers', 'Foundations, tokens, components, patterns and templates, with a real token file.'], ['A 30-day plan', 'One week at a time, each with a clear finish line.'], ['One button, done properly', 'Anatomy, variants, states, behavior, React and CSS code, documentation.'], ['Keep it running', 'Requests, version numbers, and a simple way to see if people use it.'], ['A toolkit', 'A launch checklist, four templates to copy, a cheat sheet and a glossary.']] },
  identity: { name: 'The Identity Code', shots: ['Cover', 'Introduction', 'Introduction, second page', 'Chapter one: Reality is not random', 'The self-reinforcing loop', 'A story: Two Applications', 'The myth: Everything That Happens to You, You Attracted', 'Begin'] },
};
const ORDER = ['atomic', 'laws', 'system', 'identity'], seg = (k, l, at) => `<div class="sg" role="group" aria-label="${k[1]}">${l.map(([v, t]) => `<button type="button" data-${k[0]}="${v}" aria-pressed="${v === at}">${t}</button>`).join('')}</div>`;

/* ---------- Atoms to Pages: one button, five levels ---------- */
const GL1 = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>', B1 = '<span class="sb">Search</span>', F1 = `<span class="sf">${GL1}Title or author</span>`,
  HD = `<div class="shh"><b>Shelf</b><span>Browse</span><span>Events</span><span>Branches</span><i></i>${F1}${B1}</div>`, bk = (c, t, a, s) => `<div class="shb"><em style="background:${c}">${t}</em><b>${t}</b><span>${a}</span><small>${s}</small></div>`;
const LEVELS = [['Atoms', 'One button. It cannot be split without losing its use.', `<div class="sh1">${B1}</div>`], ['Molecules', 'The button joins a label and a field. Now it has a job.', `<div class="sh2"><small>Search the catalog</small><div>${F1}${B1}</div></div>`], ['Organisms', 'The search form joins a header that every page can use.', HD],
  ['Templates', 'The header sits above empty slots. This is the layout, without the content.', `${HD}<div class="sht"><p></p><div><u></u><u></u><u></u><u></u></div></div>`],
  ['Pages', 'Real content fills the slots and shows if the parts hold.', `${HD}<div class="shp"><h4>New this week</h4><div>${bk('#fdbf1f', 'The Quiet Harbor', 'Ines Carvalho', '2 on the shelf')}${bk('#71b340', 'Bread, Slowly', 'Tom Aldous', 'Due in March')}${bk('#36a9bd', 'Maps of Rain', 'Leela Nair', '1 on the shelf')}${bk('#e9a2bd', 'Night Trains', 'Jonas Weber', '4 on the shelf')}</div></div>`]];

/* ---------- Design Systems Explained: three tokens and a screen made of them ---------- */
const row = (t, s, c) => `<li><i></i><span>${t}</span><small class="${c}">${s}</small></li>`;
const COL = [['#d83a00', 'Orange'], ['#204bff', 'Blue'], ['#0b7a4b', 'Green'], ['#6d28d9', 'Violet']];
const trySystem = () => `<div class="tr"><div class="trc tks"><div><h3>Design system</h3>${seg(['sys', 'Design system'], [['on', 'On'], ['off', 'Off']], 'on')}</div><div><h3>Action color</h3><div class="sg sw" role="group" aria-label="Action color">${COL.map(([c, n], i) => `<button type="button" data-col="${c}" aria-label="${n}" aria-pressed="${!i}" style="--c:${c}"></button>`).join('')}</div></div><div><h3>Corners</h3>${seg(['rad', 'Corners'], [['0', '0'], ['8', '8'], ['20', '20']], '8')}</div><div><h3>Spacing</h3>${seg(['gap', 'Spacing'], [['10', 'Tight'], ['16', 'Normal'], ['22', 'Open']], '16')}</div><p role="status" id="tkt">Every part reads the same three tokens.</p></div>
  <div class="trs"><div class="tk" id="tk"><div class="tkh"><b>Taskly</b><span>Tasks</span><span>Projects</span><span>Team</span></div><div class="tkb"><div class="tkl"><div class="tkt"><h4>My tasks</h4><span class="tb b1">New task</span></div><ul>${row('Write the launch email', 'In progress', 'y')}${row('Fix sign-in on small phones', 'Blocked', 'k')}${row('Book the user interviews', 'To do', '')}</ul></div><div class="tkd"><h4>Edit task</h4><small>Name</small><span class="ti">Write the launch email</span><div><span class="tb b2">Save</span><span class="tb b3">Cancel</span></div></div></div><div class="tkd tk3"><h4>Team settings</h4><span class="tb b4">Save changes</span></div></div></div></div>`;

const page = (k, n, t) => `<button type="button" class="bp" data-rd="${k}" data-n="${n}" aria-label="Open the page: ${t}"><img src="${IMG}${k}-${n}-s.webp" width="760" height="1075" alt="" loading="lazy" decoding="async"></button>`;
/** The other books, covers on one line. */
const others = (k, H, L) => `<section class="sec ob">${H('h2', 'More books')}<div>${ORDER.filter((x) => x !== k).map((x) => `<a href="#${x === 'identity' ? 'about' : x}"${x === 'identity' ? ' data-at="#book"' : ''}><span class="obc"><img src="${L('cover-book-' + x + '.webp')}" alt="Cover of ${BOOKS[x].name}" loading="lazy" decoding="async"></span><strong>${BOOKS[x].name}</strong><span>${BOOKS[x].sub || 'The old art of manifestation, for the modern mind'}</span></a>`).join('')}</div></section>`;
export const bookPage = (k, { H, L, pill, pic }) => { const b = BOOKS[k], buy = BUY[k]; return `<section class="sec top1 cs bkt"><div class="bkh">${H('h1', b.name, 'huge')}<div class="cta">${buy ? pill(buy, 'Get the book', 'dark') : ''}<button type="button" class="pill${buy ? '' : ' dark'}" data-rd="${k}"><span data-t="Read a few pages">Read a few pages</span><i></i></button></div></div><p class="bks">${b.sub}</p><dl><div><dt>Pages</dt><dd>${b.pages}</dd></div><div><dt>Format</dt><dd>PDF, A4, English</dd></div><div><dt>Example</dt><dd>${b.example}</dd></div><div><dt>Written for</dt><dd>${b.whom}</dd></div></dl></section>
  <section class="sec bkm">${pic(`book-${k}.webp`, b.alt, 'full')}</section>
  <section class="sec csi bki"><p class="big3">${b.lead}</p><div><p>${b.text}</p><p>${b.credit}</p></div></section>
  <section class="sec bky">${H('h2', b.try)}${k === 'laws' ? '<div class="guide in" data-guide="laws"></div>' : `<div class="guide in" data-learn="${k}"></div>`}</section>
  <section class="sec bkn">${H('h2', 'Inside the book')}<div class="bpl">${b.shots.map((t, i) => page(k, i + 1, t)).join('')}</div><div class="bkl">${b.list.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div></section>${others(k, H, L)}`; };

/** The Identity Code on the About page: the book that opens with the scroll (1 Jan 2027 14:34, the user: as before). */
export const identity = (b, { esc, L, pill }) => `<section class="sec" id="book"><div class="tome"><div class="tm-in"><div class="tm-leaf"><div class="tm-cov" aria-hidden="true"><img src="${L(b.cover)}" alt="" loading="lazy" decoding="async"></div><div class="tm-back"><div class="tm-page"><p>${esc(b.status)}</p><h2>${esc(b.title)}</h2><p>${esc(b.author)}</p></div></div></div>
  <div class="tm-half"><div class="tm-page"><blockquote>${esc(b.quote)}</blockquote><div><p>${esc(b.text)}</p><div class="cta">${BUY.identity ? pill(BUY.identity, 'Get the book', 'dark') : ''}<button type="button" class="pill dark" data-rd="identity"><span data-t="Read a few pages">Read a few pages</span><i></i></button></div></div></div></div></div></div></section>`;

/** The pages for the reader: [picture, words for screen readers]. */
export const sheets = (k) => BOOKS[k].shots.map((t, i) => [`${IMG}${k}-${i + 1}.webp`, t]);

/** The things to try. Returns when the part is on the page. */
export async function tries(root, click) {
  const host = root.querySelector('[data-learn]'); if (!host) return;
  const k = host.dataset.learn, { learn } = await import('./learn.js');
  if (host.isConnected) learn(host, k, click, k === 'atomic' ? { levels: LEVELS } : { tokens: trySystem(), wire: tokens });
}
function tokens(root) {
  const $ = (s) => root.querySelector(s), on = (b) => b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)), tk = $('#tk');
  const say = () => { $('#tkt').textContent = tk.classList.contains('wild') ? 'Three teams, three save buttons. A new color reaches only one of them.' : 'Every part reads the same three tokens.'; };
  root.querySelectorAll('.tks button').forEach((b) => b.addEventListener('click', () => { on(b); const d = b.dataset; if (d.col) tk.style.setProperty('--a', d.col); if (d.rad) tk.style.setProperty('--r', d.rad + 'px'); if (d.gap) tk.style.setProperty('--s', d.gap + 'px'); if (d.sys) tk.classList.toggle('wild', d.sys === 'off'); say(); }));
}
