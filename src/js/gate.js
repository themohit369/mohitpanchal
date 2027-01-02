/* The loader, after the user's own drawing (29 Dec 02:13): white ground, a bar in the middle that fills with #0017F6, and right above its right end the figures 000 to 100 in Geist Mono; 02:16: the bar is exactly as high as the figures, and all of it at 70% (figures 16.8px); 02:17: half as wide (280); 02:53, how it moves: the line springs open from a small square in its middle and the figures rise out of it. At 100 they sink back and the line closes to its middle, the way it came; then the white sheet parts there, straight, and the page stands behind it (02:57: no long line, no curve). Smaller windows: the bar gets shorter. Drawn on one canvas. Looks in grid.css (#load, .gt). */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), wait = (ms) => new Promise((y) => setTimeout(y, ms));
const INK = '#000', BLUE = '#0017f6', TRACK = '#e1e3ff', TAKES = .35 /* s, 2 Jan 2027: .7 before */, PART = .7, WIDE = 800 * PART, SIZE = 24 * PART, TALL = SIZE * 0.71 /* the height of a figure */, GAP = 10 * PART, FONT = `400 ${SIZE}px "Geist Mono"`;
/** One step of a spring: s = [place, speed], pulled to `to`. */
const spring = (s, to, k, c, dt) => { for (let i = 0; i < 4; i++) { s[1] += (k * (to - s[0]) - c * s[1]) * dt / 4; s[0] += s[1] * dt / 4; } return s[0]; };
export class Gate {
  constructor(box, calm) {
    this.calm = calm; this.box = box; this.p = 0; this.wide = [calm ? 1 : 0, 0]; this.rise = calm ? 1 : 0; this.part = null; box.setAttribute('role', 'progressbar'); box.setAttribute('aria-label', 'Loading page'); const c = this.c = document.createElement('canvas'); c.className = 'gt'; c.setAttribute('aria-hidden', 'true'); box.append(c); this.g = c.getContext('2d');
    this.fit = () => { const d = this.d = Math.min(3, Math.max(1, devicePixelRatio || 1)), w = this.w = document.documentElement.clientWidth; this.h = innerHeight; c.width = Math.round(w * d); c.height = Math.round(this.h * d); this.bar = Math.round(Math.min(WIDE, (w - 2 * clamp(w * .026, 16, 44)) * PART) / 2); this.thick = Math.round(TALL * d) / d; this.draw(); }; addEventListener('resize', this.fit); this.fit();
  }
  /** One wheel per figure: a wheel moves on only while the one after it goes from 9 to 0. */
  digits(right, low) {
    if (this.rise <= 0) return; const base = low; low += (1 - soft(clamp(this.rise))) * SIZE;
    const { g } = this, one = Math.floor(this.p) + soft(this.p % 1), carry = (n) => { const r = one % n; return Math.floor(one / n) + (r > n - 1 ? r - (n - 1) : 0); }; g.font = FONT + ', ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'left'; g.fillStyle = INK; const w = g.measureText('0').width, cap = SIZE * .74;
    g.save(); g.beginPath(); g.rect(right - w * 3, base - cap, w * 3, cap + SIZE * .03); g.clip(); [carry(100), carry(10), one].forEach((v, k) => { const f = v - Math.floor(v), x = right - w * (3 - k), n = Math.floor(v) % 10; g.fillText(n, x, low - f * SIZE); if (f > .001) g.fillText((n + 1) % 10, x, low + (1 - f) * SIZE); }); g.restore();
  }
  draw() {
    const { g, d, w, h, bar, thick, part } = this; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); if (part) { g.fillStyle = '#fff'; const e = h / 2 * (1 - part); g.fillRect(0, 0, w, e); g.fillRect(0, h - e, w, e); return; } /* the sheet, parted */
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const o = this.wide[0], b = Math.max(0, thick + (bar - thick) * o), t = thick, x = (w - b) / 2, y = Math.round((h - thick) / 2 * d) / d;
    if (this.ready) this.digits(x + b, Math.round((y - GAP) * d) / d); const k = clamp((o - .02) * 20); g.globalAlpha = k; g.fillStyle = TRACK; g.fillRect(x, y, b, t); g.fillStyle = BLUE; g.fillRect(x, y, b * this.p / 100, t); g.globalAlpha = 1;
  }
  /** Calls `step(dt, time)` for every picture until it returns true. */
  run(step) { return new Promise((ok) => { let was = performance.now(), all = 0; const go = () => { const now = performance.now(), dt = Math.min(.06, (now - was) / 1000); was = now; all += dt; const done = step(dt, all); this.draw(); done ? ok() : requestAnimationFrame(go); }; requestAnimationFrame(go); }); }
  /** `part()` says how much is there, 0 to 1. Never back, never beyond what is loaded. */
  async play(part) {
    await Promise.race([document.fonts.load(FONT).catch(() => {}), wait(1200)]); this.ready = true; this.fit(); if (!this.calm) await this.run((dt, t) => { spring(this.wide, 1, 210, 18, dt); this.rise = clamp((t - .08) / .22); return t > .3; });
    await new Promise((ok) => {
      const t0 = performance.now(); let was = t0, run = 0; const step = () => {
        const now = performance.now(), dt = Math.min(.05, (now - was) / 1000), real = now - t0 > 9000 ? 1 : part(); was = now; run = Math.min(run + dt, TAKES); if (!this.calm) spring(this.wide, 1, 210, 18, dt);
        let goal = Math.min(real, soft(run / TAKES)) * 100; if (goal > 99.99) goal = 100; this.p += (goal - this.p) * (1 - Math.exp(-dt * 16)); if (goal >= 100) this.p = Math.min(100, this.p + dt * 30); this.draw();
        this.p >= 100 ? ok() : requestAnimationFrame(step);
      }; requestAnimationFrame(step);
    });
    if (this.calm) return; this.wide = [1, 0]; await wait(60);
    await this.run((dt, t) => { this.rise = 1 - clamp(t / .16); if (t > .05) spring(this.wide, -.06, 420, 34, dt); return this.wide[0] <= .015; }); this.wide = [0, 0]; this.draw();
  }
  /** The page shows itself. */
  out() {
    if (this.calm) return wait(300); this.box.style.background = 'none'; /* from here the canvas alone covers the page */
    return this.run((dt, t) => { const k = clamp(t / .85); this.part = Math.max(1e-4, k < .5 ? 8 * k ** 4 : 1 - (2 - 2 * k) ** 4 / 2); return k >= 1; });
  }
  end() { removeEventListener('resize', this.fit); this.c.remove(); }
}
