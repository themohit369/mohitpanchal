/* A small calendar in the site's own look. open(chip) shows it beside the chip (phones: as a sheet at the bottom).
   Days in the past, days off and days too far ahead cannot be chosen. */
const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), same = (a, b) => +a === +b;
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const short = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/ (\d)/, ' $1');

export function picker(t, { calm, sound, change, next }) {
  const today = day(new Date()), last = plus(today, t.ahead), ok = (d) => d > today && d <= last && !t.off.includes(d.getDay());
  let on = plus(today, 1); for (let i = 0; !ok(on) && i < 14; i++) on = plus(on, 1); let view = new Date(on.getFullYear(), on.getMonth(), 1), at = on, chip = null;
  const box = document.createElement('dialog'), ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; box.className = 'cal'; box.setAttribute('aria-label', t.title);
  const week = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString('en-GB', { weekday: 'short' }));
  box.innerHTML = `<div><div class="cal-h"><b aria-live="polite"></b><button type="button" data-go="-1" aria-label="Previous month">${ico('M15.5 4.75L8.25 12L15.5 19.25')}</button><button type="button" data-go="1" aria-label="Next month">${ico('M8.5 19.25L15.75 12L8.5 4.75')}</button></div><div class="cal-w" aria-hidden="true">${week.map((w) => `<span>${w}</span>`).join('')}</div><div class="cal-d"></div><p></p><button type="button" class="pill dark cal-n"><span data-t=""></span><i></i></button></div>`;
  const $ = (q) => box.querySelector(q), grid = $('.cal-d'), [back, ahead] = box.querySelectorAll('[data-go]'), name = $('.cal-n span');
  const draw = (dir = 0) => {
    $('.cal-h b').textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); const lead = (view.getDay() + 6) % 7, first = plus(view, -lead);
    grid.innerHTML = [...Array(42)].map((_, i) => { const d = plus(first, i); return d.getMonth() !== view.getMonth() ? '<span></span>' : `<button type="button" data-d="${iso(d)}" ${ok(d) ? '' : 'disabled'} aria-pressed="${same(d, on)}" tabindex="${same(d, at) ? 0 : -1}" aria-label="${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}"${same(d, today) ? ' class="now"' : ''}>${d.getDate()}</button>`; }).join('');
    back.disabled = view <= today; ahead.disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > last; name.textContent = name.dataset.t = t.next.replace('{date}', short(on));
    if (dir && !calm) grid.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  const turn = (n) => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); sound.click(); draw(n); };
  const shut = () => { if (!box.open) return; if (calm) { box.close(); return; } const a = box.firstElementChild.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px) scale(.97)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { box.close(); a.cancel(); }; };
  box.addEventListener('close', () => chip?.focus({ preventScroll: true })); box.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  box.addEventListener('click', (e) => {
    if (e.target === box) { shut(); return; } const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) turn(+b.dataset.go); else if (b.dataset.d) { on = at = new Date(b.dataset.d + 'T00:00'); sound.note(on.getDate() % 8); draw(); change(on); grid.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); } else if (b.matches('.cal-n')) { shut(); next(on); }
  });
  grid.addEventListener('keydown', (e) => {
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n) return; e.preventDefault(); let d = plus(at, n); for (let i = 0; i < 14 && !ok(d); i++) d = plus(d, Math.sign(n)); if (!ok(d)) return;
    at = d; if (d.getMonth() !== view.getMonth()) view = new Date(d.getFullYear(), d.getMonth(), 1); draw(); grid.querySelector(`[data-d="${iso(d)}"]`)?.focus({ preventScroll: true });
  });
  document.body.append(box);
  return {
    get on() { return on; }, set(d) { on = at = d; }, remove() { box.remove(); },
    open(el, note) {
      chip = el; at = on; view = new Date(on.getFullYear(), on.getMonth(), 1); $('p').textContent = note; draw(); box.showModal(); window.__hold?.(true); box.addEventListener('close', () => window.__hold?.(false), { once: true }); sound.click(); const r = el.getBoundingClientRect(), c = box.firstElementChild;
      if (innerWidth > 820) { const w = c.offsetWidth, h = c.offsetHeight, y = r.bottom + 12 + h < innerHeight - 12 ? r.bottom + 12 : Math.max(12, r.top - h - 12); c.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px'; c.style.top = y + 'px'; } else c.style.left = c.style.top = '';
      grid.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      if (!calm) c.animate([{ opacity: 0, transform: innerWidth > 820 ? 'translateY(-10px) scale(.96)' : 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
    },
  };
}
