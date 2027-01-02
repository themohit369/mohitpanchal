/* "Let's work together": a message the visitor puts together by tapping words, and a board to draw on.
   The words come from data.js (site.together), so new ones can be added there. */
import { picker, short, iso } from './cal.js';
const HUES = [[32, 75, 255], [90, 130, 255], [14, 14, 14], [60, 95, 255]];
const hue = (t) => { const x = (((t % 1) + 1) % 1) * HUES.length, i = x | 0, f = x - i, a = HUES[i], b = HUES[(i + 1) % HUES.length]; return a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(','); };

const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.75 7.75A3 3 0 0 1 6.75 4.75L17.25 4.75A3 3 0 0 1 20.25 7.75L20.25 18.25A3 3 0 0 1 17.25 21.25L6.75 21.25A3 3 0 0 1 3.75 18.25ZM3.75 10.25L20.25 10.25M8 2.5L8 6.5M16 2.5L16 6.5"/></svg>';

const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.504 20.654A1 1 0 0 1 3.346 19.496L4.045 15.511A1 1 0 0 1 4.323 14.977L14.786 4.514A2 2 0 0 1 17.614 4.514L19.486 6.386A2 2 0 0 1 19.486 9.214L9.023 19.677A1 1 0 0 1 8.489 19.955ZM8.5 15.5L14.25 9.75"/></svg>', WAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.297 4.718A0.7 0.7 0 0 1 19.282 5.703L12.899 13.541A1 1 0 0 1 11.417 13.617L10.383 12.583A1 1 0 0 1 10.459 11.101ZM9.5 12.5C6.6 12.4 5.1 14.2 5 16.6C4.9 18.6 4.1 19.7 2.4 20.3C6.2 22.3 12.2 21.3 11.6 14.6Z"/></svg>', RUB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.59 15.164A2 2 0 0 1 3.602 12.348L11.586 4.364A2 2 0 0 1 14.414 4.364L19.386 9.336A2 2 0 0 1 19.386 12.164L11.872 19.678A1.5 1.5 0 0 1 10.508 20.087L8.347 19.642A1.5 1.5 0 0 1 7.58 19.224ZM7.8 8.15L15.6 15.95M10.5 20.25L21.25 20.25"/></svg>';

/** Markup of the part under the heading. */
export const talkHtml = (t, esc, arrow) => {
  let n = 0; const bits = (x) => x.split(/(\{\w+\})/).map((p) => { const k = p.match(/^\{(\w+)\}$/)?.[1]; return k ? `<button type="button" class="slot" data-k="${k}" data-c="${n++ % 4}">${k === 'date' ? CAL : ''}<span></span></button>` : esc(p); }).join('');
  /* on a phone the message runs on as one text; two short words before a choice ("for my") stay together */
  const line = (t.line.match(/[^{]*\{\w+\}[^\s{]*\s*|[^{]+$/g) || [t.line]).map((p) => p.replace(/^(\S{1,3}) (\S{1,3}) (?=\{)/, '$1\u00a0$2 ')).map((p, i) => `<span class="ln">${i === 2 ? bits(p).replace(/(\S+\s*)(?=<button)/, '<br>$1') : bits(p)}</span>`).join(''); /* from tablets up the message breaks before the last word of its third part ("start"), always at the same place */
  return `<div class="say1"><div class="tool1">${talkTabs(t, esc)}<button type="button" class="wipe1" aria-disabled="true">${RUB}<span>${esc(t.clear)}</span></button></div><p class="msg">${line}</p><div class="cta">${t.calendly ? `<button type="button" class="pill dark book"><span data-t="${esc(t.book)}">${esc(t.book)}</span><i></i></button><a class="send" href="#" hidden></a>` : `<a class="pill dark send" href="#"><span data-t="${esc(t.send)}">${esc(t.send)}</span><i></i></a>`}<button type="button" class="pill cp1"><span data-t="${esc(t.copy)}">${esc(t.copy)}</span></button></div></div>`;
};
export const talkTabs = (t, esc) => `<div class="modes" role="group" aria-label="${esc(t.modes)}"><button type="button" data-m="write" aria-pressed="true">${PEN}${esc(t.write)}</button><button type="button" data-m="draw" aria-pressed="false">${WAVE}${esc(t.draw)}</button></div>`;

export function talk(host, t, { calm, sound, copy, email }) {
  const $ = (q) => host.querySelector(q), slots = [...host.querySelectorAll('.slot')], msg = $('.msg'), hint = $('.hint'), at = Object.fromEntries(slots.map((s) => [s.dataset.k, 0]));
  const say = (b, w) => { const e = b.firstElementChild; e.textContent = w; e.dataset.t = w; }, word = (k) => k === 'date' ? short(cal.on) : t.words[k][at[k] % t.words[k].length], text = () => t.line.replace(/\{(\w+)\}/g, (_, k) => word(k));
  const cal = picker(t.calendar, { calm, sound, change: () => { roll(dateSlot); }, next: () => { if (t.calendly) window.open(booking(), '_blank', 'noopener'); else $('.send').click(); } }), dateSlot = slots.find((s) => s.dataset.k === 'date');
  /** The booking page (Cal.com or Calendly) opens on the chosen day, with the message already in it */
  const booking = () => `${t.calendly}?month=${iso(cal.on).slice(0, 7)}&date=${iso(cal.on)}&${/calendly/i.test(t.calendly) ? 'a1' : 'notes'}=${encodeURIComponent(text())}`;
  const link = () => { const subject = t.subject.replace(/\{(\w+)\}/g, (_, k) => word(k)); host.querySelectorAll('.send').forEach((a) => { a.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text())}`; }); };
  const name = (s) => s.setAttribute('aria-label', `${word(s.dataset.k)}. ${t.change}`);
  const roll = (s) => {
    const from = s.offsetWidth, sp = s.lastElementChild; sp.textContent = word(s.dataset.k); name(s); link(); if (calm) return; const to = s.offsetWidth;
    s.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    sp.animate([{ transform: 'translateY(105%) rotate(6deg)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  slots.forEach((s) => {
    const k = s.dataset.k; s.lastElementChild.textContent = word(k); name(s);
    s.addEventListener('click', () => { if (k === 'date') { ask(s); return; } pick(s); });
  });
  /* a tap opens the whole list, at the bottom of the screen on phones and under the word on bigger screens; one more tap chooses */
  const list = document.createElement('dialog'); let slot = null; list.className = 'cal opts'; document.body.append(list);
  const shut = () => { if (!list.open) return; if (calm) { list.close(); return; } const a = list.firstElementChild.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${innerWidth > 820 ? 8 : 40}px)` }], { duration: 180, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { list.close(); a.cancel(); }; };
  const pick = (s) => {
    slot = s; const k = s.dataset.k, on = at[k] % t.words[k].length, box = document.createElement('div'), h = document.createElement('b'); h.textContent = [...s.parentElement.childNodes].slice(0, [...s.parentElement.childNodes].indexOf(s)).map((q) => q.textContent).join('').replace(/^[^,]*,\s*/, '').trim(); list.setAttribute('aria-label', h.textContent);
    box.append(h, ...t.words[k].map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w; b.dataset.i = i; b.setAttribute('aria-pressed', i === on); return b; })); list.replaceChildren(box); list.showModal(); window.__hold?.(true);
    if (innerWidth > 820) { const r = s.getBoundingClientRect(), w = box.offsetWidth, q = box.offsetHeight, under = r.bottom + 8 + q <= innerHeight - 16; box.style.left = Math.max(16, Math.min(r.left, innerWidth - w - 16)) + 'px'; box.style.top = Math.max(16, under ? r.bottom + 8 : r.top - 8 - q) + 'px'; } sound.click(); list.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    if (!calm) box.animate([{ opacity: 0, transform: `translateY(${innerWidth > 820 ? 12 : 60}px)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  list.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); list.addEventListener('close', () => { window.__hold?.(false); slot?.focus({ preventScroll: true }); });
  list.addEventListener('click', (e) => { if (e.target === list) { shut(); return; } const b = e.target.closest('button'); if (!b) return; at[slot.dataset.k] = +b.dataset.i; sound.note(b.dataset.i % 8); list.querySelectorAll('button').forEach((q) => q.setAttribute('aria-pressed', q === b)); roll(slot); ready(); shut(); });
  link(); const ask = (from) => cal.open(from, t.calendly ? t.calendar.note : t.calendar.noteMail); host.querySelectorAll('.book').forEach((b) => b.addEventListener('click', () => ask(b)));
  /* the message keeps the height of its longest version, so nothing below it moves while words change */
  const hold = () => { msg.style.minHeight = ''; const was = slots.map((s) => s.lastElementChild.textContent); slots.forEach((s) => { s.lastElementChild.textContent = s.dataset.k === 'date' ? 'Wed, 30 Mar' : t.words[s.dataset.k].reduce((a, b) => (b.length > a.length ? b : a)); }); const h = msg.offsetHeight; slots.forEach((s, i) => { s.lastElementChild.textContent = was[i]; }); msg.style.minHeight = h + 'px'; };
  const cp = $('.cp1'); let ct; cp.style.minWidth = cp.offsetWidth + 'px';
  cp.addEventListener('click', async () => { const ok = await copy(text()); sound.click(); say(cp, ok ? t.copied : t.failed); clearTimeout(ct); ct = setTimeout(() => say(cp, t.copy), 1800); });

  /* ---------- the board ---------- */
  /* Clear wakes up as soon as there is something to clear: changed words while writing, strokes while drawing */
  const wipe = $('.wipe1'); function ready() { const on = mode === 'draw' ? lines.some((l) => !l.demo && !l.out) : Object.values(at).some((n) => n); if (on === ready.on) return; ready.on = on; wipe.setAttribute('aria-disabled', !on); if (on && !calm) wipe.animate([{ scale: .9 }, { scale: 1.08, offset: .45 }, { scale: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); }
  const cv = document.createElement('canvas'); cv.className = 'board'; cv.setAttribute('aria-hidden', 'true'); host.append(cv); const g = cv.getContext('2d');
  let W = 0, H = 0, lines = [], now = null, mode = 'write', demo = 0, dirty = true, seen = false, last = 0;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (w === W && h === H) return;
    if (W && w !== W) { const k = w / W; lines.forEach((l) => l.p.forEach((q) => { q.x *= k; q.y *= k; })); } W = w; H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); g.setTransform(r, 0, 0, r, 0, 0); hold(); dirty = true;
  };
  const add = (l, x, y) => { const a = l.p[l.p.length - 1]; if (a) { const d = Math.hypot(x - a.x, y - a.y); if (d < 3) return; const w = Math.max(.45, Math.min(1, 1.25 - d / 60)); l.len += d; l.p.push({ x, y, s: l.len, w: a.w + (w - a.w) * .3 }); } else l.p.push({ x, y, s: 0, w: .5 }); if (l.p.length > 1400) now = null; dirty = true; };
  /** one stroke: a soft glow, the coloured body, a thin light on top */
  const stroke = (l, time, big) => {
    const p = l.p, n = p.length, wide = (i) => big * p[i].w * Math.min(1, .35 + i / 7) * (l.done ? Math.min(1, .35 + (n - 1 - i) / 7) : 1); if (n === 1) { g.fillStyle = `rgb(${hue(l.h)})`; g.beginPath(); g.arc(p[0].x, p[0].y, big / 2, 0, 7); g.fill(); return; }
    for (const [k, a] of [[2.6, .07], [1.7, .12], [1, 1]]) for (let i = 1; i < n; i++) {
      const A = p[i - 1], B = p[i], z = p[i - 2] || A, x0 = (z.x + A.x) / 2, y0 = (z.y + A.y) / 2, x1 = (A.x + B.x) / 2, y1 = (A.y + B.y) / 2;
      g.strokeStyle = `rgba(${hue(l.h + B.s / 900 - time * .12)},${a})`; g.lineWidth = wide(i) * k; g.lineCap = a === 1 ? 'round' : 'butt'; g.beginPath(); g.moveTo(i === 1 ? A.x : x0, i === 1 ? A.y : y0); g.quadraticCurveTo(A.x, A.y, i === n - 1 ? B.x : x1, i === n - 1 ? B.y : y1); g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = big * .13; g.lineCap = 'round'; g.beginPath(); for (let i = 1; i < n; i++) { const q = big * .2 * p[i].w; i === 1 ? g.moveTo(p[i].x - q, p[i].y - q) : g.lineTo(p[i].x - q, p[i].y - q); } g.stroke();
  };
  /* the first time the board opens, a loop and a line draw themselves to show what it is for */
  const show = () => { const wide = innerWidth > 820, r = $(wide ? '.msg' : 'h2').getBoundingClientRect(), o = host.getBoundingClientRect(), y = (wide ? (r.top + r.bottom) / 2 : r.bottom) - o.top + 26, x = r.left - o.left, w = Math.min(r.width, W - x * (wide ? 1 : 2)), R = Math.min(56, w * .09); demo = 1; const l = { p: [], len: 0, h: 0, demo: true }; lines.push(l); const N = 90, t0 = performance.now(); const go = () => { if (!lines.includes(l)) return; const to = Math.min(N, Math.floor((performance.now() - t0) / 1100 * N)); while (l.i !== to && (l.i = (l.i ?? -1) + 1) <= to) { const f = l.i / N, a = Math.max(0, Math.min(1, (f - .36) / .3)) * Math.PI * 2; add(l, x + w * (f < .36 ? f / .72 : f < .66 ? .5 : .5 + (f - .66) / .68) + Math.sin(a) * R, y + 24 + Math.sin(f * 7) * 6 - (1 - Math.cos(a)) * R); if (l.i === to) break; } if (to < N) requestAnimationFrame(go); else l.done = true; }; go(); };
  const set = (m) => {
    if (m === mode) return; mode = m; host.classList.toggle('draw', m === 'draw'); hint.textContent = m === 'draw' ? t.hintDraw : t.hint; host.querySelectorAll('.modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m)); dirty = true; ready();
    if (m === 'draw' && !demo && !lines.length && !calm) show();
  };
  host.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => { sound.click(); set(b.dataset.m); }));
  wipe.addEventListener('click', () => { if (!ready.on) return; sound.whoosh(true); if (mode === 'draw') { lines.forEach((l) => { l.out = l.out || 1; }); now = null; } else slots.forEach((s) => { const k = s.dataset.k; if (at[k] && k !== 'date') { at[k] = 0; roll(s); } }); ready(); });
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { if (e.button > 0 || now) return; lines.forEach((l) => { if (l.demo) l.out = l.out || 1; }); now = { p: [], len: 0, h: Math.random(), id: e.pointerId }; lines.push(now); if (lines.length > 60) lines.shift(); add(now, ...pos(e)); ready(); try { cv.setPointerCapture(e.pointerId); } catch { /* the pointer is gone already */ } sound.note(lines.length % 8); });
  cv.addEventListener('pointermove', (e) => { if (!now || now.id !== e.pointerId) return; for (const q of e.getCoalescedEvents?.() || [e]) if (now) add(now, ...pos(q)); });
  const up = (e) => { if (now?.id === e.pointerId) { now.done = true; now = null; dirty = true; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  new ResizeObserver(size).observe(host); size(); document.fonts?.ready.then(hold);
  /** once per frame while the section is near the screen */
  const run = () => {
    const t1 = performance.now(), dt = Math.min(.1, (t1 - last) / 1000); last = t1;
    const r = host.getBoundingClientRect(), near = r.top < innerHeight && r.bottom > 0; if (seen && !near && mode === 'draw') set('write'); seen = near; /* phones: the page scrolls normally again when the visitor comes back */
    if (!near || mode !== 'draw' || !(dirty || (lines.length && !calm))) return; dirty = false;
    lines.forEach((l) => { if (l.out) l.out -= dt * 2.6; }); lines = lines.filter((l) => l.out === undefined || l.out > 0); g.clearRect(0, 0, W, H); const time = calm ? 0 : performance.now() / 1000, big = innerWidth < 821 ? 13 : 20;
    lines.forEach((l) => { g.globalAlpha = l.out ? Math.max(0, l.out) : 1; stroke(l, time, big * (l.out ? .4 + l.out * .6 : 1)); }); g.globalAlpha = 1;
  };
  run.off = () => { cal.remove(); list.remove(); }; return run;
}
