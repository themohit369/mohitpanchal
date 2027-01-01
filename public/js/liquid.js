/* Liquid glass for the menu and the corner name (1 Jan 2027, the user's wish). What lies behind is bent at the rim, as by a thick lens, and stays calm in the middle.
   The bend is a small picture of directions, drawn here to the exact size of each pill. Only Chromium can bend a backdrop; other browsers show the clear glass without the bend. */
const NS = 'http://www.w3.org/2000/svg', RIM = 15, BEND = 46;
const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
/** red says how far to look sideways, green how far up or down; 128 means straight through */
function lens(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = g.createImageData(w, h), d = m.data, r = h / 2;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + .5, py = y + .5, cx = Math.max(r, Math.min(w - r, px)), dx = px - cx, dy = py - r, l = Math.hypot(dx, dy) || 1, t = Math.max(0, 1 - (r - l) / RIM), k = t > 0 ? Math.min(1, t) ** 2.4 : 0;
    d[i] = 128 - 127 * k * dx / l; d[i + 1] = 128 - 127 * k * dy / l; d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(m, 0, 0); return c.toDataURL();
}
/** host: the thing that wears the glass; x, t, b: how far the glass stands out at the sides, the top and the bottom; soft: how blurred the middle is */
export function liquid(list) {
  const ua = navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium') ?? !!window.chrome; if (!ua || matchMedia('(prefers-reduced-transparency:reduce)').matches) return;
  const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); document.body.append(svg);
  list.forEach(([host, x, t, b, soft = 3], n) => {
    if (!host) return; const id = `lq${n}`, f = el('filter', { id, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: 0, y: 0 }), im = el('feImage', { x: 0, y: 0, result: 'm', preserveAspectRatio: 'none' });
    f.append(el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: soft, result: 's' }), im, el('feDisplacementMap', { in: 's', in2: 'm', scale: BEND, xChannelSelector: 'R', yChannelSelector: 'G' })); svg.append(f); let was = '';
    const fit = () => { const w = Math.round(host.offsetWidth + 2 * x), h = Math.round(host.offsetHeight + t + b); if (innerWidth < 821 || w < 2 * RIM || h < 20 || `${w},${h}` === was) return; was = `${w},${h}`; for (const e of [f, im]) { e.setAttribute('width', w); e.setAttribute('height', h); } im.setAttribute('href', lens(w, h)); host.style.setProperty('--lq', `url(#${id})`); };
    new ResizeObserver(fit).observe(host); fit();
  });
}
