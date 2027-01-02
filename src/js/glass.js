/* Glass button: what lies behind it bends at the rim like in a thick lens, and a soft light follows the pointer.
   Bending needs a filter that only Chromium applies to the background; other browsers get the frosted glass from grid.css. */
const BENDS = /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)');
const NS = 'http://www.w3.org/2000/svg';
const make = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

/** Picture of the lens: red and green say how far each pixel looks sideways and up or down; the middle is flat. */
const lens = (w, h, r, rim) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, l = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const depth = r - l - Math.min(Math.max(qx, qy), 0), k = Math.max(0, 1 - Math.max(0, depth) / rim), f = 1 - Math.sqrt(1 - k * k);
    let nx = 0, ny = 0; if (l > 0) { nx = Math.max(qx, 0) / l * Math.sign(px); ny = Math.max(qy, 0) / l * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
    d[i] = 128 - nx * f * 127; d[i + 1] = 128 - ny * f * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
};

export function glass(el, host, { id = 'lens', soft = 1.6, bend = 54, rim = .42 } = {}) {
  let w = 0, h = 0, map, svg;
  if (BENDS) {
    svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); const f = make('filter', { id, x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB' });
    map = make('feImage', { x: 0, y: 0, result: 'm', preserveAspectRatio: 'none' });
    f.append(make('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: soft, result: 's' }), map, make('feDisplacementMap', { in: 's', in2: 'm', scale: bend, xChannelSelector: 'R', yChannelSelector: 'G', result: 'b' }), make('feGaussianBlur', { in: 'b', stdDeviation: .9, result: 'c' }), make('feColorMatrix', { in: 'c', type: 'saturate', values: 1.6 }));
    svg.append(f); host.append(svg);
    const size = () => {
      const W = el.offsetWidth, H = el.offsetHeight; if (!W || W === w && H === h) return; w = W; h = H;
      map.setAttribute('width', W); map.setAttribute('height', H); map.setAttribute('href', lens(W, H, Math.min(H / 2, parseFloat(getComputedStyle(el).borderRadius) || 0), H * rim)); el.classList.add('bend');
    };
    new ResizeObserver(size).observe(el); size();
  }
  host.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--gx', `${e.clientX - r.left}px`); el.style.setProperty('--gy', `${e.clientY - r.top}px`); el.style.setProperty('--ga', `${Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)}rad`); });
}
