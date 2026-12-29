/* The 404 page. The white page looks empty, but another one lies under it, and only the ice stone lets you see it.
   Every small arrow in there points to the page that got lost. Hold the ice over it for a moment and it thaws: the ice opens over the window and the page becomes the 0 of 404.
   The stone is the one of the site (rock.js); what it bends here is a drawing of the hidden side, kept in `under`. */
import { T, View, calm, touch } from './gl.js';
import { shard, SPAN } from './rock.js';
import { sound } from './sound.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), HOLD = .55;
/* the lost page: a sheet with a folded corner and a face */
const SHEET = 'M10 0H70L100 30V120Q100 130 90 130H10Q0 130 0 120V10Q0 0 10 0Z', FOLD = 'M70 0V20Q70 30 80 30H100Z';
const page = (face) => `<svg viewBox="0 0 100 130" aria-hidden="true"><path d="${SHEET}" fill="#fff"/><path d="${FOLD}" fill="#0e0e0e"/><g fill="none" stroke="#0e0e0e" stroke-width="6" stroke-linecap="round">${face}</g></svg>`;
const HAPPY = '<path d="M30 62v6M70 62v6M32 86Q50 104 68 86"/>';
export const lostPage = (home, work) => `<section class="fz" tabindex="0" aria-label="Move the ice with the mouse, a finger or the arrow keys to find the lost page."><h1 class="sr">404, page not found</h1>
  <div class="fz-n" aria-hidden="true"><b>4</b><i></i><b>4</b></div>
  <div class="fz-t"><p class="fz-e">Page not found</p><p class="fz-h" role="status">This page is frozen in here somewhere.</p><p class="fz-e fz-i">${touch ? 'Drag' : 'Move'} the ice. The arrows inside point to it.</p></div>
  <div class="fz-w" aria-hidden="true"><div class="fz-n"><b>4</b><i>${page(HAPPY)}</i><b>4</b></div></div>
  <div class="fz-s" aria-hidden="true"><u></u><canvas></canvas></div>
  <div class="fz-b"><button type="button" class="pill fz-r" hidden>Hide it again</button>${home}${work}</div></section>`;

export class Frost extends View {
  constructor(host) {
    const el = host.querySelector('.fz-s'); super(el.lastChild, 24); this.host = host; host.frost = this; this.el = el; this.$ = (s) => host.querySelector(s); this.dpr = Math.min(devicePixelRatio || 1, 1.6);
    this.map = document.createElement('canvas'); this.map.width = this.map.height = 640; this.mg = this.map.getContext('2d', { alpha: false }); this.tex = new T.CanvasTexture(this.map); this.tex.minFilter = T.LinearMipmapLinearFilter; this.tex.generateMipmaps = true;
    this.mesh = shard(this.tex); this.scene.add(this.mesh); this.camera.position.z = 1.32 / Math.tan(12 * Math.PI / 180); this.resize();
    this.under = document.createElement('canvas'); this.ug = this.under.getContext('2d', { alpha: false }); this.ink = getComputedStyle(document.documentElement);
    Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0, to: null, won: false, hold: 0, begun: 0, band: 9, turn: new T.Quaternion().setFromEuler(new T.Euler(.25, .4, -.16)), av: new T.Vector3(.1, .3, 0), dq: new T.Quaternion(), ax: new T.Vector3(), keys: new Set() });
    this.wire(); this.lay(); this.x = this.W / 2; this.y = this.mid; document.fonts?.ready.then(() => { if (!this.dead) this.lay(); });
  }
  resize() { if (this.mesh) this.mesh.material.uniforms.px.value = 2.64 / this.h; }
  dispose() { this.dead = true; this.stop.abort(); clearTimeout(this.id); this.tex.dispose(); super.dispose(); }
  wire() {
    this.stop = new AbortController(); const on = (e, n, f, o = {}) => e.addEventListener(n, f, { signal: this.stop.signal, ...o }), h = this.host;
    const go = (x, y) => { const r = h.getBoundingClientRect(); this.to = [clamp(x - r.left, 0, this.W), clamp(y - r.top, 0, this.H)]; if (!this.begun) this.begun = performance.now(); };
    let grab = null; /* a finger moves the ice from wherever it lies, so it never covers what it looks for */
    on(h, 'pointerdown', (e) => { if (e.pointerType === 'mouse' || e.target.closest('a,button')) return; grab = [e.pointerId, this.x - e.clientX, this.y - e.clientY]; h.setPointerCapture(e.pointerId); });
    on(h, 'pointermove', (e) => { if (this.won) return; if (e.pointerType === 'mouse') go(e.clientX, e.clientY); else if (grab?.[0] === e.pointerId) { const r = h.getBoundingClientRect(); go(e.clientX + grab[1] + r.left, e.clientY + grab[2] + r.top); } });
    ['pointerup', 'pointercancel'].forEach((n) => on(h, n, () => { grab = null; }));
    on(h, 'keydown', (e) => { if (/^Arrow/.test(e.key) && !this.won) { e.preventDefault(); this.keys.add(e.key); } }); on(window, 'keyup', (e) => this.keys.delete(e.key)); on(window, 'blur', () => this.keys.clear());
    on(this.$('.fz-r'), 'click', () => this.again()); on(window, 'resize', () => this.lay(true));
  }
  /** Measures the page and draws its hidden side. */
  lay(moved) {
    const r = this.host.getBoundingClientRect(), W = this.W = this.host.clientWidth, H = this.H = this.host.clientHeight; if (!W || !H) return; const n = this.$('.fz-n i').getBoundingClientRect(); this.mid = n.top - r.top + n.height / 2; this.S = this.el.offsetWidth;
    if (!this.hid || moved) this.hide(); if (!this.to) { this.x = W / 2; this.y = this.mid; } this.paint();
  }
  /** Where the page hides: far from the stone, clear of words and buttons. */
  hide() {
    const r = this.host.getBoundingClientRect(), k = this.size = clamp(this.W * .06, 54, 88), full = [...this.host.querySelectorAll('.fz-t p,.fz-b>*,.fz-n b')].filter((e) => e.offsetWidth && !e.closest('.fz-w')).map((e) => { const q = e.getBoundingClientRect(); return [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top, e.tagName === 'B' ? .4 : 3]; });
    let best = 1e9; for (let i = 0; i < 160; i++) { const x = k + Math.random() * (this.W - k * 2), y = k + Math.random() * (this.H - k * 2); let c = Math.random() * .3; for (const f of full) if (x + k * .7 > f[0] && x - k * .7 < f[2] && y + k * .9 > f[1] && y - k * .9 < f[3]) c += f[4]; if (Math.hypot(x - this.x, y - this.y) < Math.min(this.W, this.H) * .42) c += 2; if (c < best) { best = c; this.hid = [x, y]; } }
  }
  paint() {
    const { W, H, ug: g, hid: [hx, hy], size: k } = this, d = Math.min(devicePixelRatio || 1, 2), r = this.host.getBoundingClientRect(), blue = this.ink.getPropertyValue('--ac').trim() || '#204bff';
    this.under.width = Math.round(W * d); this.under.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = blue; g.fillRect(0, 0, W, H);
    /* a field of needles, all turned to the lost page, brighter the nearer it is */
    const step = 50, far = Math.hypot(W, H); g.lineWidth = 4.5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff';
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { const dx = hx - x, dy = hy - y, l = Math.hypot(dx, dy); if (l < k * 1.15) continue; g.save(); g.globalAlpha = .72 + .28 * (1 - clamp(l / far * 1.8)) ** 2; g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.moveTo(4, -9); g.lineTo(13, 0); g.lineTo(4, 9); g.stroke(); g.restore(); }
    /* what stands on the page stands here too, in white */
    const range = document.createRange(); for (const e of this.host.querySelectorAll('.fz>.fz-n b,.fz>.fz-t p,.fz>.fz-b>*')) { if (!e.offsetWidth) continue; const s = getComputedStyle(e), btn = e.matches('.fz-b>*'); if (btn) { const q = e.getBoundingClientRect(); g.fillStyle = '#fff'; g.beginPath(); (g.roundRect || g.rect).call(g, q.left - r.left, q.top - r.top, q.width, q.height, parseFloat(s.borderTopLeftRadius) || 0); g.fill(); }
      g.fillStyle = btn ? blue : '#fff'; g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const up = g.measureText('4').fontBoundingBoxAscent, w = document.createTreeWalker(e, 4); for (let n; (n = w.nextNode());) for (const m of n.data.matchAll(/\S+/g)) { range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length); const q = range.getBoundingClientRect(); if (q.width) g.fillText(m[0], q.left - r.left, q.top - r.top + up); } }
    /* the page itself, asleep */
    g.save(); g.translate(hx, hy); g.rotate(-.12); g.scale(k / 100, k / 100); g.translate(-50, -65); g.fillStyle = '#fff'; g.fill(new Path2D(SHEET)); g.fillStyle = '#0e0e0e'; g.fill(new Path2D(FOLD)); g.strokeStyle = '#0e0e0e'; g.lineWidth = 6; g.stroke(new Path2D('M24 66Q31 73 38 66M62 66Q69 73 76 66M42 92Q50 86 58 92')); g.restore();
  }
  found() {
    this.won = true; this.keys.clear(); const h = this.host, s = Math.max(1, Math.round((performance.now() - this.begun) / 1000)); sound.ting(.8, 2); sound.whoosh(true);
    h.style.setProperty('--x', `${this.x}px`); h.style.setProperty('--y', `${this.y}px`); h.classList.add('won'); this.$('.fz-h').textContent = 'Found it. Thanks for the thaw.'; this.$('.fz-i').textContent = `It took you ${s} second${s > 1 ? 's' : ''}.`; this.$('.fz-r').hidden = false;
  }
  again() {
    const h = this.host; h.classList.remove('won'); this.$('.fz-r').hidden = true; this.$('.fz-h').textContent = 'This page is frozen in here somewhere.'; this.$('.fz-i').textContent = `${touch ? 'Drag' : 'Move'} the ice. The arrows inside point to it.`;
    this.won = false; this.hold = 0; this.begun = 0; this.band = 9; this.to = null; this.vx = this.vy = 0; this.x = this.W / 2; this.y = this.mid; this.hide(); this.paint(); h.focus({ preventScroll: true }); sound.click();
  }
  update(dt, t) {
    if (!this.S || !this.hid) return false; dt = Math.min(dt, .05); this.el.style.opacity = this.won ? 0 : 1; if (this.won && (this.gone1 = (this.gone1 || 0) + dt) > 1) return false; if (!this.won) this.gone1 = 0;
    if (this.keys.size) { const k = this.keys, v = 620 * dt, p = this.to ||= [this.x, this.y]; if (!this.begun) this.begun = performance.now(); p[0] = clamp(p[0] + ((k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0)) * v, 0, this.W); p[1] = clamp(p[1] + ((k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0)) * v, 0, this.H); }
    /* heavy: it hangs behind the hand on a soft spring and rolls the way it is pulled */
    const float = this.to || calm ? 0 : Math.sin(t * .9) * this.S * .02, [gx, gy] = this.to || [this.W / 2, this.mid], n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; if (calm) { this.x = gx; this.y = gy; } else if (!this.won) for (let i = 0; i < n; i++) { this.vx += ((gx - this.x) * 62 - this.vx * 13) * h; this.vy += ((gy + float - this.y) * 62 - this.vy * 13) * h; this.x += this.vx * h; this.y += this.vy * h; }
    const q = 1 - Math.exp(-dt * 2.6); this.av.x += (.05 + clamp(this.vy * .0022, -2.4, 2.4) - this.av.x) * q; this.av.y += (.22 + clamp(this.vx * .0022, -2.4, 2.4) - this.av.y) * q; const l = this.av.length(); if (!calm && l) this.turn.premultiply(this.dq.setFromAxisAngle(this.ax.copy(this.av).normalize(), l * dt)).normalize(); this.mesh.quaternion.copy(this.turn);
    /* how near: a soft tick at every step closer; held over the page for a moment it thaws */
    if (!this.won && this.to) { const d = Math.hypot(this.x - this.hid[0], this.y - this.hid[1]), b = Math.floor(d / (this.S * .6)); if (b < this.band) sound.tick(); this.band = b; this.hold = d < this.S * .26 ? this.hold + dt : 0; if (this.hold > HOLD) this.found(); }
    this.mesh.scale.setScalar(1 + .10 * clamp(this.hold / HOLD));
    this.el.style.transform = `translate3d(${(this.x - this.S / 2).toFixed(2)}px,${(this.y - this.S / 2).toFixed(2)}px,0)`;
    { const g = this.mg, w = this.map.width, span = this.S * SPAN, k = this.under.width / this.W; g.fillStyle = this.ink.getPropertyValue('--ac').trim() || '#204bff'; g.fillRect(0, 0, w, w); g.drawImage(this.under, (this.x - span / 2) * k, (this.y - span / 2) * k, span * k, span * k, 0, 0, w, w); this.tex.needsUpdate = true; }
  }
}
