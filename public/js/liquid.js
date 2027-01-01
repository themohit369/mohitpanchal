/* Glass for the menu (1 Jan 2027 22:50, the user: what lies behind must show through, blurred, and no colours at the sides). The picture behind is softly blurred in the middle and bent at the rim, as by a thick lens.
   Only Chromium can bend a backdrop; other browsers show the same blurred glass without the bend. It is also shown when the system asks for less transparency: the user's own Mac does, and wants to see it. */
const NS = 'http://www.w3.org/2000/svg', RIM = 18, BEND = 72;
const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
/** two small pictures in the size of the pill. First: red says how far to look sideways, green how far up or down, 128 is straight through. Second: how calm it is, full in the middle, nothing at the rim */
function lens(w, h) {
  const r = h / 2, mk = (f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const px = x + .5, py = y + .5, cx = Math.max(r, Math.min(w - r, px)), dx = px - cx, dy = py - r, l = Math.hypot(dx, dy) || 1; m.data.set(f(dx / l, dy / l, r - l), i); }
    g.putImageData(m, 0, 0); return c.toDataURL(); };
  return [mk((x, y, d) => { const k = Math.max(0, Math.min(1, 1 - d / RIM)) ** 2; return [128 - 127 * k * x, 128 - 127 * k * y, 128, 255]; }), mk((x, y, d) => { const t = Math.max(0, Math.min(1, (d - 3) / 11)); return [255, 255, 255, 255 * t * t * (3 - 2 * t)]; })];
}
/** host: the thing that wears the glass; x, t, b: how far the glass stands out at the sides, the top and the bottom; soft: how blurred the middle is */
export function liquid(list) {
  const ua = navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium') ?? !!window.chrome; if (!ua) return;
  const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', class: 'lqs', style: 'position:absolute' }); document.body.append(svg);
  list.forEach(([host, x, t, b, soft = 6], n) => {
    if (!host) return; const id = `lq${n}`, f = el('filter', { id, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: 0, y: 0 }), im = el('feImage', { x: 0, y: 0, result: 'm', preserveAspectRatio: 'none' }), ma = el('feImage', { x: 0, y: 0, result: 'k', preserveAspectRatio: 'none' });
    f.append(im, ma, el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 2, result: 's' }));
    f.append(el('feDisplacementMap', { in: 's', in2: 'm', scale: BEND, xChannelSelector: 'R', yChannelSelector: 'G', result: 'rim' }),
      el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: soft, result: 'bl' }), el('feFlood', { result: 'tint' }), el('feComposite', { in: 'tint', in2: 'bl', operator: 'over', result: 'mid' }), el('feComposite', { in: 'mid', in2: 'k', operator: 'in', result: 'calm' }), el('feComposite', { in: 'calm', in2: 'rim', operator: 'over' }));
    svg.append(f); let was = '';
    const fit = () => { const w = Math.round(host.offsetWidth + 2 * x), h = Math.round(host.offsetHeight + t + b); if (innerWidth < 821 || w < 2 * RIM || h < 20 || `${w},${h}` === was) return; was = `${w},${h}`; for (const e of [f, im, ma]) { e.setAttribute('width', w); e.setAttribute('height', h); } const [p, q] = lens(w, h); im.setAttribute('href', p); ma.setAttribute('href', q); host.style.setProperty('--lq', `url(#${id})`); host.classList.add('lqon'); };
    new ResizeObserver(fit).observe(host); fit();
  });
}
