/* "Let's work together" (1 Jan 2027 02:05, the user: another concept): the next working days stand in a row, one is chosen, one button books a call on it.
   Nothing to fill in. The earlier message to put together from words is kept in talk.js, not loaded. */
import { picker, short, iso } from './cal.js';
const TXT = { ask: 'Pick a day for a call.', note: 'You choose the exact time on the next page, in your own time zone.', book: 'Book {date}', more: 'Another day', count: 24 }, plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), part = (d, o) => d.toLocaleDateString('en-GB', o);
const list = (t) => { const out = [], c = t.calendar; for (let d = plus(new Date(), 1), i = 0; out.length < TXT.count && i < c.ahead; i++, d = plus(d, 1)) if (!c.off.includes(d.getDay())) out.push(d); return out; };

export const daysHtml = (t, esc) => `<div class="dys" role="group" aria-label="${esc(TXT.ask)}"><div class="dyr">${list(t).map((d, i, l) => `<button type="button" class="dy" data-d="${iso(d)}" aria-pressed="${!i}"><span>${part(d, { weekday: 'short' })}${i && l[i - 1].getMonth() === d.getMonth() ? `<i class="sr"> ${part(d, { month: 'long' })}</i>` : ` <em>${part(d, { month: 'short' })}</em>`}</span> <b>${d.getDate()}</b></button>`).join('')}</div></div><div class="dyf"><p>${esc(TXT.ask)}<span>${esc(TXT.note)}</span></p><div class="cta"><a class="pill dark book" target="_blank" rel="noopener"><span></span><i></i></a><button type="button" class="pill oth"><span data-t="${esc(TXT.more)}">${esc(TXT.more)}</span></button></div></div>`;

export function days(host, t, { calm, sound, email }) {
  const all = [...host.querySelectorAll('.dy')], book = host.querySelector('.book'), name = book.firstElementChild; let on = null;
  const set = (d) => {
    on = d; const k = iso(d); all.forEach((b) => b.setAttribute('aria-pressed', b.dataset.d === k)); show(all.find((b) => b.dataset.d === k)); name.textContent = name.dataset.t = TXT.book.replace('{date}', short(d)); cal.set(d);
    book.href = t.calendly ? `${t.calendly}?month=${k.slice(0, 7)}&date=${k}` : `mailto:${email}?subject=${encodeURIComponent('Call on ' + short(d))}`;
  };
  /* 1 Jan 2027 03:33, the user: 24 days in one row that a hand can pull (touch and a sideways wheel move it by themselves); the card under the pointer gets wider, the others make room */
  const row = host.querySelector('.dys'); let x = null, far = 0, v = 0, id = 0;
  const slide = () => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { if (x !== null || Math.abs(v) < .3) return; row.scrollLeft += v; v *= .94; slide(); }); };
  row.addEventListener('pointerdown', (e) => { if (e.button || e.pointerType === 'touch') return; x = e.clientX; far = v = 0; });
  row.addEventListener('pointermove', (e) => { if (x === null) return; const m = x - e.clientX; far += Math.abs(m); x = e.clientX; if (far > 6) { if (!row.hasPointerCapture(e.pointerId)) { row.setPointerCapture(e.pointerId); row.classList.add('dg'); } v = m; row.scrollLeft += m; } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => row.addEventListener(k, () => { if (x === null) return; x = null; row.classList.remove('dg'); if (!calm) slide(); }));
  row.addEventListener('click', (e) => { if (e.detail && far > 6) { e.preventDefault(); e.stopPropagation(); } far = 0; }, true); /* the end of a pull chooses nothing */
  row.addEventListener('wheel', (e) => { v = 0; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  const show = (b) => { if (!b || !row.clientWidth) return; const r = b.getBoundingClientRect(), o = row.getBoundingClientRect(), p = parseFloat(getComputedStyle(row).paddingLeft); const m = r.left < o.left + p ? r.left - o.left - p : r.right > o.right - p ? r.right - o.right + p : 0; if (m) row.scrollBy({ left: m, behavior: calm ? 'instant' : 'smooth' }); };
  const cal = picker(t.calendar, { calm, sound, change: set, next: () => book.click() });
  set(new Date(all[0].dataset.d + 'T00:00'));
  all.forEach((b, i) => b.addEventListener('click', () => { sound.note(i % 8); set(new Date(b.dataset.d + 'T00:00')); }));
  host.querySelector('.dys').addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key], i = all.indexOf(document.activeElement); if (n && all[i + n]) { e.preventDefault(); all[i + n].focus(); } });
  host.querySelector('.oth').addEventListener('click', (e) => cal.open(e.currentTarget, t.calendar.note));
  const run = () => {}; run.off = () => cal.remove(); return run;
}
