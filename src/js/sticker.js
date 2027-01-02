/** The Muzli sticker: take it at any place, one side peels up and folds over, pull further and it comes off; let go and it sticks where it is, anywhere on the page.
 *  Two layers do it. The face is cut along the fold; the back (the sticker's own outline in white) is the other part, mirrored over the fold. */
export function mount(el, page, sound, calm) {
  const face = el.querySelector('img'), back = el.querySelector('i'), home = el.parentElement, KEEP = .30, off = new AbortController(), on = (t, k, f, o) => t.addEventListener(k, f, { signal: off.signal, ...o });
  let S = el.offsetWidth, ang = -.62, lift = 0, want = 0, grab = null, loose = false, raf = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, wide = innerWidth;
  const rest = calm ? 0 : .07; want = lift = rest; // one corner is always a little up, so that it asks to be pulled
  /* the part of the square on one side of the fold, as a clip path */
  const half = (ux, uy, k, out) => { const L = S * 2, c = S / 2, s = out ? 1 : -1, a = [c + ux * k - uy * L, c + uy * k + ux * L], b = [c + ux * k + uy * L, c + uy * k - ux * L]; return `polygon(${[a, b, [b[0] + s * ux * L, b[1] + s * uy * L], [a[0] + s * ux * L, a[1] + s * uy * L]].map((p) => p.map((n) => n.toFixed(2) + 'px').join(' ')).join(',')})`; };
  const draw = () => {
    const ux = Math.cos(ang), uy = Math.sin(ang), k = S * (.49 - lift), span = S * (Math.abs(ux) + Math.abs(uy)), at = (d) => (50 + d / span * 100).toFixed(1) + '%';
    face.style.clipPath = lift > .004 ? half(ux, uy, k, false) : 'none'; back.parentElement.style.visibility = lift > .004 ? 'visible' : 'hidden';
    back.style.clipPath = half(ux, uy, k, true); back.style.transform = `matrix(${1 - 2 * ux * ux},${-2 * ux * uy},${-2 * ux * uy},${1 - 2 * uy * uy},${2 * k * ux},${2 * k * uy})`;
    back.style.backgroundImage = `linear-gradient(${ang * 180 / Math.PI + 90}deg,#aeb4c6 ${at(k)},#f3f4f8 ${at(k + S * Math.min(.07, lift * .4))},#fff ${at(k + S * lift * .8)},#dfe2ea ${at(k + S * lift * 1.02)})`;
  };
  const step = (t) => {
    const dt = Math.min(50, t - (last || t - 16)) / 16.7, e = 1 - Math.pow(grab ? .55 : .8, dt); last = t; lift += (want - lift) * e;
    if (loose) { px += (tx - px) * (1 - Math.pow(.5, dt)); py += (ty - py) * (1 - Math.pow(.5, dt)); el.style.translate = `${px.toFixed(2)}px ${py.toFixed(2)}px`; }
    draw(); if (grab || Math.abs(want - lift) > .002 || (loose && Math.hypot(tx - px, ty - py) > .3)) raf = requestAnimationFrame(step); else { lift = want; draw(); raf = last = 0; }
  };
  const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
  /* where the sticker would lie in the page without its shift */
  const base = () => { const r = el.getBoundingClientRect(), v = page.getBoundingClientRect(); return { x: r.left - v.left - px, y: r.top - v.top - py }; };
  /* let go: off the card and onto the page, at the same spot (not earlier, a finger loses an element that moves in the document) */
  const settle = () => { if (el.parentElement === page) return; const b = base(); page.append(el); el.classList.add('fr'); el.style.width = S + 'px'; px += b.x; tx += b.x; py += b.y; ty += b.y; el.style.translate = `${px}px ${py}px`; };
  const back0 = () => { if (el.parentElement === page) { home.prepend(el); el.classList.remove('fr'); el.style.width = el.style.translate = ''; } loose = false; px = py = tx = ty = 0; S = el.offsetWidth; want = lift = rest; ang = -.62; draw(); };
  on(el, 'pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); loose = false; home.closest('section,.sec')?.style.setProperty('z-index', '5'); grab = { x: e.clientX, y: e.clientY, sy: scrollY, lx: e.clientX, ly: e.clientY }; el.classList.add('up'); want = Math.max(rest, .1); sound.click(); go();
  });
  on(el, 'pointermove', (e) => {
    if (!grab) { if (e.pointerType === 'mouse' && !calm && !loose) { want = .14; go(); } return; }
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y + scrollY - grab.sy, d = Math.hypot(dx, dy);
    if (!loose) {
      if (d > 4) { let a = Math.atan2(-dy, -dx), w = a - ang; w -= Math.round(w / 2 / Math.PI) * 2 * Math.PI; ang += w * (d < 30 ? .35 : .22); } // the side away from the pull comes up first
      want = Math.min(.5, Math.max(.1, d / 2 / S)); if (d > S * .8) { loose = true; want = KEEP; grab.b = base(); grab.ox = px - e.clientX + dx * .35; grab.oy = py - e.clientY - scrollY + dy * .35; sound.tick(); }
    }
    if (loose) {
      const mx = e.clientX - grab.lx, my = e.clientY - grab.ly, m = Math.hypot(mx, my); if (m > 2) { let w = Math.atan2(-my, -mx) - ang; w -= Math.round(w / 2 / Math.PI) * 2 * Math.PI; ang += w * Math.min(.16, m / 90); }
      const { b } = grab; tx = Math.max(-b.x, Math.min(page.clientWidth - S - b.x, e.clientX + grab.ox)); ty = Math.max(-b.y, Math.min(page.scrollHeight - S - b.y, e.clientY + scrollY + grab.oy));
    }
    grab.lx = e.clientX; grab.ly = e.clientY; go();
  });
  const drop = () => { if (!grab) return; if (loose) { sound.click(); settle(); } grab = null; el.classList.remove('up'); want = rest; go(); };
  on(el, 'pointerup', drop); on(el, 'pointercancel', drop); on(el, 'pointerleave', () => { if (!grab) { want = rest; go(); } }); on(el, 'dragstart', (e) => e.preventDefault());
  on(window, 'resize', () => { if (Math.abs(innerWidth - wide) > 1) { wide = innerWidth; back0(); } });
  draw(); el.classList.add('ok');
  return () => { off.abort(); cancelAnimationFrame(raf); };
}
