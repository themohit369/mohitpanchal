/* The own logo: the loader fills it like a glass and sends it to the menu; on a page change the next page opens through its shape. */
const M = [[28, .5], [18, .5, 11, 8, 7, 17], [2, 29, 0, 45, 0, 62], [0, 84, 2, 102, 11, 114], [21, 126, 48, 130, 84, 130], [120, 130, 146, 127, 156, 114], [165, 102, 167, 84, 167, 62], [167, 45, 166, 29, 161, 18], [157, 7, 149, 0, 139, 0], [130, 0, 123, 8, 117, 17], [108, 29, 102, 38, 96, 46], [90, 56, 78, 56, 72, 49], [66, 41, 60, 32, 54, 24], [46, 12, 39, .5, 28, .5]];
const CX = 84, CY = 88, ROOM = 30; // the point we fly through, and the free space around it

/** Logo outline in pixels, drawn around the middle of the screen. */
const logo = (s, W, H) => M.map((c, i) => (i ? 'C' : 'M') + c.map((v, k) => ((k % 2 ? H / 2 + (v - CY) * s : W / 2 + (v - CX) * s)).toFixed(1)).join(' ')).join('') + 'Z';
/** Scale at which the opening covers the whole screen. */
const full = () => Math.hypot(innerWidth, innerHeight) / 2 / ROOM * 1.04;
/** Dark sheet with a logo-shaped opening. s = 0 closes it. */
export const sheet = (path, s) => { const W = innerWidth, H = innerHeight; path.setAttribute('d', `M-2 -2H${W + 2}V${H + 2}H-2Z` + (s > 0 ? logo(s, W, H) : '')); };
/** 0..1: the opening grows from `from` until nothing of the sheet is left. Even growth in ratio, so it reads as moving forward. */
export const grow = (path, from, k) => sheet(path, from * (full() / from) ** k);
/** Liquid level inside the logo picture, 0..1, with a soft moving surface. */
export const fill = (el, k, t) => {
  if (k >= 1) { el.style.clipPath = 'none'; return; }
  const a = 2.6 * Math.min(1, (1 - k) * 6), y = 103 - 106 * k, pts = [];
  for (let i = 0; i <= 24; i++) pts.push(`${(i / 24 * 100).toFixed(1)}% ${(y + Math.sin(i * .42 + t * .0052) * a + Math.sin(i * .8 - t * .0038) * a * .5).toFixed(2)}%`);
  el.style.clipPath = `polygon(${pts.join(',')},100% 101%,0% 101%)`;
};
/** Big logo in the middle of the screen (k = 0) on its way to the small one in the menu (k = 1), along a soft arc. */
export const place = (el, k, to) => {
  const W = innerWidth, H = innerHeight, w = Math.min(W * .56, H * .5, 460), h = w * 751 / 960, x = (W - w) / 2, y = (H - h) / 2 - H * .02;
  el.style.width = w + 'px'; if (!k) { el.style.transform = `translate(${x}px,${y}px)`; return; }
  const r = to.getBoundingClientRect(), s = 1 + (r.width / w - 1) * k, cx = x + w / 2 + (r.left + r.width / 2 - x - w / 2) * k, cy = y + h / 2 + (r.top + r.height / 2 - y - h / 2) * k ** 1.5;
  el.style.transform = `translate(${cx}px,${cy}px) rotate(${-10 * Math.sin(k * Math.PI)}deg) scale(${s}) translate(${-w / 2}px,${-h / 2}px)`;
};
