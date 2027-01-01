// Inspect, as on the first site: one switch. While it is on, links and buttons rest and every element can be read:
// hover shows its size, type, colour, padding and margin, a click pins it. Only the switch itself keeps working.
const SKIP = '#ins,#insp-ui,#load,#wipe,#fig,#drag', root = document.documentElement;
const make = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const px = (v) => Math.round(parseFloat(v) || 0);

/* ---------- colours and numbers ---------- */
const rgba = (c) => { const n = (c.match(/[\d.]+/g) ?? []).map(Number); return n.length < 3 ? [0, 0, 0, 0] : [n[0], n[1], n[2], n[3] ?? 1]; };
const hex = (c) => `#${rgba(c).slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const light = (c) => { const [r, g, b] = rgba(c).map((v) => (v / 255 <= .03928 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const behind = (el) => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (rgba(c)[3] > .05) return c; } return 'rgb(255,255,255)'; };
const sides = (s, k) => ['Top', 'Right', 'Bottom', 'Left'].map((d) => Math.max(0, px(s[k + d])));
/* ---------- what is drawn over the page ---------- */
const area = (kind, x, y, w, h) => { if (w <= 0 || h <= 0) return []; const i = make('i', '', kind); i.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; return [i]; };
const label = (x, y, n) => { const b = make('b', String(n)); b.style.cssText = `left:${Math.max(4, Math.min(x, innerWidth - 60))}px;top:${Math.max(4, Math.min(y, innerHeight - 24))}px`; return b; };
const bands = (r, [t, right, b, l], kind, out = 0) => [...area(kind, r.left, r.top - out * t, r.width, t), ...area(kind, r.left, r.bottom - (out ? 0 : b), r.width, b), ...area(kind, r.left - out * l, r.top, l, r.height), ...area(kind, r.right - (out ? 0 : right), r.top, right, r.height)];
/** the size of every padding and margin, written on its band */
const sizes = (r, [t, right, b, l], kind, out = 0) => {
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, tag = (n, x, y) => { if (n < 1 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return []; const e = make('b', String(n), kind); e.style.cssText = `left:${Math.max(14, Math.min(x, innerWidth - 14))}px;top:${Math.max(10, Math.min(y, innerHeight - 10))}px`; return [e]; }, s = out ? -1 : 1;
  return [...tag(t, cx, r.top + s * t / 2), ...tag(b, cx, r.bottom - s * b / 2), ...tag(l, r.left + s * l / 2, cy), ...tag(right, r.right - s * right / 2, cy)];
};
/** margin, padding and content as nested boxes, for the card */
function model(el) {
  const s = getComputedStyle(el), four = (k) => ['Top', 'Right', 'Bottom', 'Left'].map((d) => px(s[k + d])), ring = (name, v, inside) => { const e = make('div', '', `bx-${name}`); e.append(make('em', name), ...v.map((n, i) => make('span', String(n), 'trbl'[i])), inside); return e; };
  const w = parseFloat(s.width), h = parseFloat(s.height), p = four('padding'), own = make('strong', Number.isFinite(w) && Number.isFinite(h) ? `${Math.round(s.boxSizing === 'border-box' ? w - p[1] - p[3] : w)} × ${Math.round(s.boxSizing === 'border-box' ? h - p[0] - p[2] : h)}` : 'inline');
  return ring('margin', four('margin'), ring('padding', p, own));
}
/** distance to the nearest neighbour on each side */
function gaps(el, r) {
  const best = new Map(), near = (k, d, x, y, w, h) => { if (d >= -1 && d <= 320 && d < (best.get(k)?.d ?? Infinity)) best.set(k, { d, x, y, w, h }); }, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (const s of el.parentElement?.children ?? []) {
    const q = s.getBoundingClientRect(); if (s === el || !q.width || !q.height) continue;
    if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 8) { near('t', r.top - q.bottom, cx, q.bottom, 1, r.top - q.bottom); near('b', q.top - r.bottom, cx, r.bottom, 1, q.top - r.bottom); }
    if (Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 8) { near('l', r.left - q.right, q.right, cy, r.left - q.right, 1); near('r', q.left - r.right, r.right, cy, q.left - r.right, 1); }
  }
  return [...best.values()].filter((g) => g.d >= 4).flatMap((g) => [...area('ln1', g.x, g.y, g.w, g.h), g.h > 1 ? label(g.x + 6, g.y + g.h / 2 - 10, Math.round(g.d)) : label(g.x + g.w / 2 - 12, g.y - 24, Math.round(g.d))]);
}
/** distance between the pinned thing and the one under the pointer */
function between(p, r) {
  const gx = Math.max(p.left - r.right, r.left - p.right), gy = Math.max(p.top - r.bottom, r.top - p.bottom), X = Math.min(p.right, r.right), Y = Math.min(p.bottom, r.bottom), mx = (Math.max(p.left, r.left) + X) / 2, my = (Math.max(p.top, r.top) + Y) / 2;
  return [...(gy > 0 ? [...area('ln1', mx, Y, 1, gy), label(mx + 6, Y + gy / 2 - 10, Math.round(gy))] : []), ...(gx > 0 ? [...area('ln1', X, my, gx, 1), label(X + gx / 2 - 12, my - 24, Math.round(gx))] : [])];
}
function facts(el) {
  const at = [el, ...el.querySelectorAll('*')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) ?? el /* where the words really are */, s = getComputedStyle(at), ink = [s.color, ...['::before', '::after'].map((k) => getComputedStyle(at, k).color)].find((c) => rgba(c)[3] > .05) ?? s.color /* rolling labels are drawn by a pseudo element */, own = getComputedStyle(el), r = el.getBoundingClientRect(), back = behind(el), a = light(ink), b = light(back), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), size = parseFloat(s.fontSize), line = parseFloat(s.lineHeight), track = parseFloat(s.letterSpacing);
  const picture = /^(IMG|CANVAS|SVG|VIDEO)$/i.test(el.tagName), words = !picture && el.textContent.trim(), rows = [];
  if (words) rows.push(['Font', `${s.fontFamily.split(',')[0].replace(/["']/g, '')} ${s.fontWeight}`], ['Size', `${+size.toFixed(1)} / ${line ? +line.toFixed(1) : 'auto'}${track ? `, ${(track / size).toFixed(3)}em` : ''}`], ['Text', hex(ink), ink]);
  if (!picture) rows.push(['Back', hex(back), back]);
  if (words) rows.push(['Contrast', `${ratio.toFixed(1)}:1, AA ${ratio >= (size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5) ? 'pass' : 'fail'}`]);
  if (/flex|grid/.test(own.display) && own.gap !== 'normal' && own.gap !== '0px') rows.push(['Gap', own.gap]);
  if (px(own.borderTopLeftRadius)) rows.push(['Radius', own.borderTopLeftRadius]);
  return { name: el.tagName.toLowerCase(), size: `${Math.round(r.width)} × ${Math.round(r.height)}`, rows, css: `font-family: ${s.fontFamily};\nfont-size: ${s.fontSize};\nfont-weight: ${s.fontWeight};\nline-height: ${s.lineHeight};\nletter-spacing: ${s.letterSpacing};\ncolor: ${hex(ink)};\nbackground: ${hex(back)};\npadding: ${own.padding};\nmargin: ${own.margin};\nborder-radius: ${own.borderRadius};` };
}

/** copy: the site's own way to the clipboard; click: its click sound */
export function setup({ copy, click }) {
  const b = make('button', 'Inspect'); let stop = null; b.id = 'ins'; b.type = 'button'; b.title = 'Inspect (G)'; b.setAttribute('aria-label', 'Inspect'); b.setAttribute('aria-pressed', false); b.append(make('i')); document.querySelector('#snd').before(b);
  const toggle = () => { if (stop) { stop(); stop = null; } else stop = look(copy, toggle); b.setAttribute('aria-pressed', !!stop); };
  b.addEventListener('click', () => { toggle(); click(); });
  addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open]')) toggle(); });
}

/** Reads whatever is under the pointer; a click or tap pins it. Returns the way to end it. */
function look(copy, exit) {
  const ui = make('div'), cols = make('div'), layer = make('div'), card = make('div'), end = new AbortController(), { signal } = end; ui.id = 'insp-ui'; cols.id = 'insp-grid'; ui.append(layer, card); document.body.append(cols, ui); /* the columns lie under the header, the card above it */ let told = false; root.classList.add('insp');
  let at = { x: 0, y: 0 }, off = { x: 0, y: 0 }; /* where the pointer is; where the pinned thing was pressed */
  let pin = null, over = null, drawn = null, css = '', run = 0, was = '';
  /* the card stands beside the spot that is inspected: it goes along with the pointer, and once pinned it stays where the press was */
  const place = (t) => {
    const r = t.getBoundingClientRect(), x0 = pin ? r.left + off.x : at.x, y0 = pin ? r.top + off.y : at.y, m = 12, d = 16, w = card.offsetWidth, h = card.offsetHeight, H = innerHeight - m; let x = x0 + d, y = y0 + d;
    if (x + w > innerWidth - m) x = x0 - d - w; if (y + h > H) y = y0 - d - h;
    y = Math.round(Math.max(m, Math.min(y, H - h))); card.style.transform = innerWidth < 821 ? `translateY(${y}px)` : `translate(${Math.round(Math.max(m, Math.min(x, innerWidth - w - m)))}px,${y}px)`;
  };
  const draw = () => {
    run = requestAnimationFrame(draw); if (pin && !pin.isConnected) pin = null; if (over && !over.isConnected) over = null; const el = over ?? pin;
    if (!el) { if (was !== 'none') { was = 'none'; layer.replaceChildren(); drawn = null; card.className = `ic idle${told ? ' told' : ''}`; card.style.transform = ''; card.replaceChildren(make('p', matchMedia('(pointer:coarse)').matches ? 'Tap anything to read it.' : 'Hover anything. Click to pin.')); } return; }
    const r = el.getBoundingClientRect(), p = pin?.getBoundingClientRect(), key = [r.x, r.y, r.width, r.height, p?.x, p?.y].map(Math.round).join() + (pin ? 1 : 0); if (key === was && drawn === (pin ?? el)) { place(drawn); return; } was = key;
    const s = getComputedStyle(el), q = el.parentElement.getBoundingClientRect();
    layer.replaceChildren(...bands(r, sides(s, 'padding'), 'pd1'), ...bands(r, sides(s, 'margin'), 'mg1', 1), ...(q.width > r.width + 2 && q.height > r.height + 2 ? area('pa1', q.left, q.top, q.width, q.height) : []), ...area('ol1', r.left, r.top, r.width, r.height), ...(p ? area('pn1', p.left, p.top, p.width, p.height) : []), ...(p && over && over !== pin ? between(p, r) : gaps(el, r).filter((e) => e.tagName !== 'B' || !sides(s, 'margin').some(Boolean))), ...sizes(r, sides(s, 'padding'), 'pn'), ...sizes(r, sides(s, 'margin'), 'mn', 1));
    const t = pin ?? el;
    if (drawn !== t) {
      const d = facts(t), top = make('p'), list = make('dl'); css = d.css; top.append(make('span', d.name), make('span', d.size)); d.rows.forEach(([k, v, c]) => { const dd = make('dd', v); if (c) { const u = make('u'); u.style.background = c; dd.prepend(u); } list.append(make('dt', k), dd); });
      card.replaceChildren(top, model(t), list); if (pin) { told = true; const x = make('button', '', 'ix'); x.type = 'button'; x.setAttribute('aria-label', 'Close this card'); top.append(x); const acts = make('div', '', 'ia'), b = make('button', 'Copy CSS'), up = make('button', 'Parent'); b.type = up.type = 'button'; up.className = 'up1'; if (t.parentElement && t.parentElement !== document.body) acts.append(up); acts.append(b); card.append(acts); } card.className = `ic${pin ? ' on' : ''}`; drawn = t;
    }
    place(t);
  };
  const LETTERS = 'h1,h2,h3,.pill,button,p', find = (t) => { // split headlines and labels count as one thing, everything else is read by itself
    if (!(t instanceof Element) || t === document.body || t === root) return null; const svg = t.closest('svg') ?? (t.tagName === 'CANVAS' ? t.closest('button') : null), el = svg ?? (/^(I|B|EM|SPAN|STRONG)$/.test(t.tagName) && !t.querySelector('img,canvas,p,div') && t.closest(LETTERS) || t); return el.closest(SKIP) || el.id === 'view' ? null : el;
  };
  /* An unseen sheet lies over the whole page while Inspect is on, so no press ever reaches a link or a button; what lies below is only looked up.
     The links give up their address as well, for apps that open links by themselves. Scrolling works through the sheet. */
  const sheet = make('div'), links = [...document.querySelectorAll('a[href]')].map((a) => [a, a.getAttribute('href')]); sheet.id = 'insp-sheet'; ui.prepend(sheet); links.forEach(([a]) => a.removeAttribute('href'));
  const below = (e) => { const list = document.elementsFromPoint(e.clientX, e.clientY).filter((n) => !ui.contains(n) && !cols.contains(n)); return { list, own: !!list[0]?.closest('#ins') }; }, opt = { capture: true, signal }, free = (n) => ui.contains(n) || !!n.closest?.('#ins');
  sheet.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; at = { x: e.clientX, y: e.clientY }; const { list, own } = below(e); sheet.style.setProperty('cursor', own ? 'pointer' : 'crosshair', 'important'); over = own ? null : find(list[0]); }, { signal });
  sheet.addEventListener('pointerleave', () => { over = null; }, { signal });
  sheet.addEventListener('click', (e) => {
    const { list, own } = below(e); if (own) { exit(); return; }
    const el = find(list[0]); at = { x: e.clientX, y: e.clientY }; pin = el === pin ? null : el; if (pin) { const r = pin.getBoundingClientRect(); off = { x: at.x - r.left, y: at.y - r.top }; } over = null; drawn = null; was = ''; setTimeout(() => { if (pin && facts(pin).css !== css) { drawn = null; was = ''; } }, 450);
  }, { signal });
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.className === 'up1') { const a = pin.getBoundingClientRect(), b = pin.parentElement.getBoundingClientRect(); off = { x: off.x + a.left - b.left, y: off.y + a.top - b.top }; pin = pin.parentElement; over = null; drawn = null; was = ''; return; }
    if (b.className === 'ix') { pin = over = drawn = null; was = ''; return; }
    copy(css).then((ok) => { b.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { b.textContent = 'Copy CSS'; }, 1400); });
  }, { signal });
  /* and whatever still finds its way to the page is stopped */
  ['click', 'auxclick', 'pointerdown', 'mousedown', 'touchstart', 'dragstart', 'submit'].forEach((k) => addEventListener(k, (e) => { if (free(e.target)) return; e.stopImmediatePropagation(); if (k !== 'pointerdown' && k !== 'touchstart') e.preventDefault(); }, { ...opt, passive: false }));
  addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !free(e.target) && e.target.closest?.('a,button,[tabindex]')) { e.preventDefault(); e.stopPropagation(); return; } if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; if (pin) { pin = null; drawn = null; was = ''; } else exit(); }, { capture: true, signal });
  draw(); return () => { end.abort(); cancelAnimationFrame(run); ui.remove(); cols.remove(); links.forEach(([a, h]) => a.setAttribute('href', h)); root.classList.remove('insp'); };
}
