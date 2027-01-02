/* The 404 page. The zero of 404 is alive and hungry: it has eaten the page that was asked for, and now it wants the rest.
   Small things float about, one throws them into its mouth; when nothing is left it swallows the visitor as well, and there, inside, lies the lost page.
   Everything is made here, in code: the zero is one soft ring (`body`) whose points are laid anew in every frame. */
import { T, View, calm, touch } from './gl.js';
import { sound } from './sound.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const NU = 128, NV = 28, TAU = Math.PI * 2, SAY = 'Zero is still hungry.', HOW = 'Throw something into its mouth.', TITLE = 'This page got eaten.';
/* the lost page: a sheet with a folded corner and a face */
const SHEET = '<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M10 0H70L100 30V120Q100 130 90 130H10Q0 130 0 120V10Q0 0 10 0Z" fill="#fff"/><path d="M70 0V20Q70 30 80 30H100Z" fill="#0e0e0e"/><path d="M30 62v6M70 62v6M32 86Q50 104 68 86" fill="none" stroke="#0e0e0e" stroke-width="6" stroke-linecap="round"/></svg>';
export const lostPage = (home, work) => `<section class="fz zr" tabindex="0" aria-label="A hungry zero. Drag things into its mouth, or press the space bar to feed it."><h1 class="sr">404, page not found</h1>
  <div class="fz-w" aria-hidden="true"><div class="fz-n"><b>4</b><i>${SHEET}</i><b>4</b></div></div><canvas class="zr-c" aria-hidden="true"></canvas>
  <div class="fz-t"><p class="fz-e">Page not found</p><p class="fz-h">${TITLE}</p><p class="fz-e fz-i" role="status">${SAY} ${HOW}</p></div>
  <div class="fz-b"><button type="button" class="pill fz-r" hidden>Let me out</button>${home}${work}</div></section>`;

/* ---------- the food ---------- */
/* outlines of Chambal Sans */
const FOUR = [[643, 745], 'M67 276V491L700 1490H878V1184H769L343 510V498H1226V276ZM777 0V341L781 438V1490H1035V0Z'];
const AT = [[985, 525], 'M1019 -417Q790 -417 612 -355Q435 -293 312 -173Q190 -53 126 120Q63 294 63 516Q63 733 127 908Q191 1083 314 1209Q437 1334 615 1400Q792 1467 1018 1467Q1230 1467 1396 1402Q1561 1338 1675 1222Q1788 1107 1847 953Q1906 798 1906 619Q1906 496 1886 384Q1866 272 1818 184Q1770 97 1687 46Q1605 -4 1480 -4Q1419 -4 1368 14Q1317 33 1285 69Q1252 105 1244 157H1236Q1220 116 1178 81Q1136 47 1073 26Q1011 5 934 5Q797 5 699 71Q600 138 548 255Q496 372 496 526Q496 681 557 795Q618 910 721 972Q824 1034 949 1034Q1050 1034 1122 1000Q1193 965 1215 929H1226V1010H1428V318Q1428 264 1454 230Q1480 196 1527 196Q1586 196 1621 243Q1657 289 1673 385Q1689 482 1689 632Q1689 756 1656 856Q1623 957 1563 1033Q1503 1110 1419 1161Q1335 1213 1232 1239Q1130 1265 1013 1265Q835 1265 700 1211Q565 1156 473 1057Q382 958 336 821Q289 684 289 519Q289 343 338 206Q386 70 480 -24Q574 -117 713 -165Q851 -213 1032 -213Q1115 -213 1194 -200Q1273 -187 1337 -169Q1400 -151 1434 -138L1495 -323Q1450 -346 1374 -368Q1298 -389 1206 -403Q1113 -417 1019 -417ZM968 214Q1060 214 1115 250Q1170 286 1194 358Q1218 429 1218 534Q1218 634 1194 697Q1169 761 1115 791Q1060 821 970 821Q889 821 831 784Q774 747 743 682Q713 617 713 534Q713 451 738 378Q762 305 818 260Q873 214 968 214Z'];
/** A letter as shapes, its middle at 0 and 1 = one em. */
const letter = ([[cx, cy], d]) => { const p = new T.ShapePath(), X = (v) => (v - cx) / 2048, Y = (v) => (v - cy) / 2048; let x = 0, y = 0;
  for (const [, c, a] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) { const n = a.trim().split(/[ ,]+|(?=-)/).filter(Boolean).map(Number); if (c === 'M') p.moveTo(X(x = n[0]), Y(y = n[1])); else if (c === 'L') p.lineTo(X(x = n[0]), Y(y = n[1])); else if (c === 'H') p.lineTo(X(x = n[0]), Y(y)); else if (c === 'V') p.lineTo(X(x), Y(y = n[0])); else if (c === 'Q') p.quadraticCurveTo(X(n[0]), Y(n[1]), X(x = n[2]), Y(y = n[3])); }
  return p.toShapes(); };
const poly = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const box = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
const disc = (r, x = 0, y = 0) => { const s = new T.Shape(); s.absarc(x, y, r, 0, TAU); return s; };
const puff = (s, depth, bevel, seg = 12) => { const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelOffset: -bevel * .8, bevelSegments: 9, curveSegments: seg }); g.translate(0, 0, -depth / 2); return round(g); };
/** Round edges: corners that lie on one spot share their light, unless the surface really breaks there. */
function round(g) {
  const p = g.attributes.position, n = g.attributes.normal, at = new Map(), out = new Float32Array(n.count * 3); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 2e3)).join(); at.has(k) ? at.get(k).push(i) : at.set(k, [i]); }
  for (const l of at.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j) > .62) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); } const d = Math.hypot(x, y, z) || 1; out.set([x / d, y / d, z / d], i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g;
}
const moved = (g, x, y, z) => g.translate(x, y, z);

/** What floats about: [what the page says when it is gone, its parts as [shape, colour]]. All about 1 wide. */
const FOOD = {
  cursor: ['That was a cursor. Crunchy.', () => [[puff(poly([[-.30, .50], [-.30, -.36], [-.09, -.17], [.05, -.50], [.21, -.43], [.07, -.11], [.36, -.09]]), .10, .07), 'ink']]],
  toggle: ['A switch. Now it is off.', () => [[puff(box(1.06, .58, .285), .16, .11), 'ac'], [moved(puff(disc(.20), .06, .07, 24), .235, 0, .20), 'white']]],
  image: ['It likes pictures.', () => [[puff(box(1, .80, .15), .10, .07), 'pl'], [moved(puff(poly([[-.36, -.24], [-.10, .10], [.04, -.06], [.16, .06], [.36, -.24]]), .02, .035), 0, 0, .13), 'ink'], [moved(puff(disc(.085), .02, .035, 20), .20, .19, .13), 'ac']]],
  at: ['An @. No reply expected.', () => [[puff(letter(AT), .05, .03, 5), 'ac']]],
  check: ['Checked.', () => [[puff(box(.84, .84, .2), .16, .10), 'ink'], [moved(puff(poly([[-.25, .02], [-.16, .11], [-.06, .01], [.16, .23], [.25, .14], [-.06, -.18]]), .02, .035), 0, -.02, .19), 'white']]],
  chat: ['It ate your words.', () => { const s = new T.Shape(); s.moveTo(-.30, -.24); s.lineTo(-.30, -.50); s.lineTo(-.02, -.24); s.lineTo(.30, -.24); s.quadraticCurveTo(.50, -.24, .50, -.04); s.lineTo(.50, .20); s.quadraticCurveTo(.50, .40, .30, .40); s.lineTo(-.30, .40); s.quadraticCurveTo(-.50, .40, -.50, .20); s.lineTo(-.50, -.04); s.quadraticCurveTo(-.50, -.22, -.30, -.24); return [[puff(s, .10, .07), 'pl'], ...[-.22, 0, .22].map((x) => [moved(puff(disc(.065), .02, .03, 16), x, .08, .13), 'ink'])]; }],
  four: ['There goes a 4.', () => [[puff(letter(FOUR), .04, .074, 8), 'ink']]],
};
const WIDE = [['cursor', .12, .27], ['toggle', .87, .24], ['image', .09, .76], ['chat', .92, .72], ['at', .27, .86], ['check', .74, .87]], TALL = [['cursor', .18, .27], ['toggle', .50, .29], ['at', .83, .26], ['image', .19, .74], ['check', .50, .72], ['chat', .82, .75]];

const MOUTH_V = 'attribute float rim;varying float r;varying vec2 q;void main(){r=rim;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const MOUTH_F = 'uniform vec3 ac;uniform float deep,b;varying float r;varying vec2 q;void main(){float d=smoothstep(.30,1.,r)*.62+smoothstep(-.2,1.,q.y/b)*.34;gl_FragColor=vec4(ac*(1.-clamp(d,0.,.86)*deep),1.);}'; /* plain values: the blue of the page, darker towards the lips */

export class Zero extends View {
  constructor(host) {
    super(host.querySelector('.zr-c'), 24, 200); this.host = host; host.zero = this; this.$ = (s) => host.querySelector(s); this.dpr = Math.min(devicePixelRatio || 1, touch ? 2 : 1.75);
    const css = getComputedStyle(document.documentElement), c = this.col = Object.fromEntries(['ac', 'ink', 'pl'].map((k) => [k, new T.Color(css.getPropertyValue('--' + k).trim())])); c.white = new T.Color(1, 1, 1);
    const mat = (color, more) => new T.MeshPhysicalMaterial({ color, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .42, ...more }), M = this.mat = { ink: mat(c.ink, { envMapIntensity: .62, roughness: .28 }), ac: mat(c.ac, { envMapIntensity: .34 }), pl: mat(c.pl, { envMapIntensity: .32 }), white: mat(c.white, { envMapIntensity: .32 }) };
    this.key = new T.DirectionalLight(0xffffff, 1.3); this.key.position.set(-3, 6, 9); this.scene.add(this.key);
    /* the zero: ring, mouth, tongue, eyes */
    const me = this.me = new T.Group(); this.scene.add(me);
    const g = this.ring = new T.BufferGeometry(), idx = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3));
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(idx); this.body = new T.Mesh(g, M.ink); this.body.frustumCulled = false; me.add(this.body);
    const h = this.hole = new T.BufferGeometry(), rim = new Float32Array(NU + 2).fill(1), fan = []; rim[0] = 0; for (let i = 0; i < NU; i++) fan.push(0, i + 1, i + 2); h.setAttribute('position', new T.BufferAttribute(new Float32Array((NU + 2) * 3), 3)); h.setAttribute('rim', new T.BufferAttribute(rim, 1)); h.setIndex(fan);
    this.gulf = new T.Mesh(h, new T.ShaderMaterial({ vertexShader: MOUTH_V, fragmentShader: MOUTH_F, side: T.DoubleSide, uniforms: { ac: { value: new T.Vector3(...[1, 3, 5].map((i) => parseInt((css.getPropertyValue('--ac').trim() || '#204bff').slice(i, i + 2), 16) / 255)) }, deep: { value: 1 }, b: { value: 1 } } })); this.gulf.frustumCulled = false; me.add(this.gulf);
    const ball = new T.SphereGeometry(1, 40, 28); this.tongue = new T.Mesh(ball, mat(c.ac.clone().lerp(c.white, .42), { envMapIntensity: .26 })); me.add(this.tongue);
    this.eyes = [-1, 1].map((s) => { const e = new T.Group(), w = new T.Mesh(ball, M.white), p = new T.Mesh(ball, M.ink); w.scale.set(1, 1, .55); p.scale.set(.5, .5, .2); e.add(w, p); e.pup = p; e.side = s; me.add(e); return e; });
    this.food = []; const add = (k, i) => { const o = new T.Group(), m = new T.Group(); FOOD[k][1]().forEach(([geo, col]) => m.add(new T.Mesh(geo, M[col]))); o.add(m); this.scene.add(o); this.food.push({ k, o, m, x: 0, y: 0, z: 0, vx: 0, vy: 0, hx: 0, hy: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, ph: i * 1.7, eaten: false, in: 0, size: 1, tilt: [(i % 2 ? 1 : -1) * .35, (i % 3 - 1) * .3, (i % 2 ? -1 : 1) * .22] }); };
    WIDE.forEach(([k], i) => add(k, i)); add('four', 6); add('four', 7);
    Object.assign(this, { open: 0, ov: 0, sq: 0, sv: 0, lx: 0, ly: 0, chew: 0, fat: 0, look: [0, 0], blink: 2, idle: 0, eaten: 0, big: 1, end: 0, belly: 0, wait: 0, mx: 0, my: 0, out: 0, next: null, hum: 0 });
    this.fit(); this.food.forEach((f) => { f.x = f.hx; f.y = f.hy; }); this.wire();
  }
  resize() {
    const W = this.W = this.w / 100, H = this.H = this.h / 100, tall = this.w < 821, F = this.F = Math.min(W * (tall ? .47 : .36), H * (tall ? .5 : .60)); this.camera.position.z = H / 2 / Math.tan(12 * Math.PI / 180); if (!this.food) return;
    const s = clamp(Math.min(W * .078, H * .125), .62, 1.25), put = tall ? TALL : WIDE; for (const f of this.food) if (f.k !== 'four') { const p = put.find((q) => q[0] === f.k); f.hx = (p[1] - .5) * W; f.hy = (.5 - p[2]) * H; f.size = s * (f.k === 'at' ? 1.05 : 1); }
    const [a, b] = this.food.slice(-2), gap = F * (tall ? .665 : .69); a.hx = -gap; b.hx = gap; a.hy = b.hy = 0; a.size = b.size = F;
  }
  dispose() { this.stop.abort(); super.dispose(); }
  wire() {
    this.stop = new AbortController(); const on = (e, n, f) => e.addEventListener(n, f, { signal: this.stop.signal }), h = this.host, c = this.canvas;
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / 100, (r.top + r.height / 2 - e.clientY) / 100]; };
    const near = (x, y) => { let b = null, d = 1e9; for (const f of this.food) { if (f.eaten) continue; const q = Math.hypot(f.x - x, f.y - y) / (f.k === 'four' ? f.size * .42 : Math.max(.34, f.size * .68)); if (q < 1 && q < d) { d = q; b = f; } } return b; };
    on(h, 'pointermove', (e) => { const [x, y] = at(e); this.mx = x; this.my = y; this.seen1 = true; const g = this.grab; if (g) { g.gx = x + g.ox; g.gy = y + g.oy; if (Math.hypot(x - g.sx, y - g.sy) > .06) g.moved = true; this.idle = 0; } else if (e.pointerType === 'mouse') c.style.cursor = !this.end && near(x, y) ? 'grab' : ''; });
    on(h, 'pointerdown', (e) => { if (this.end || e.button || e.target.closest('a,button')) return; const [x, y] = at(e), f = near(x, y); this.idle = 0; this.mx = x; this.my = y; this.seen1 = true; if (!f) { if (Math.hypot(x / .62, y) < this.F * .42) { this.sv -= 5; this.blink = 0; sound.knock(.5, 2); } return; } this.next = null; this.grab = { f, ox: f.x - x, oy: f.y - y, gx: f.x, gy: f.y, sx: x, sy: y, id: e.pointerId }; h.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; sound.click(); });
    const drop = () => { const g = this.grab; if (!g) return; this.grab = null; c.style.cursor = ''; if (!g.moved) this.next = g.f; /* only clicked: it goes in by itself */ }; on(h, 'pointerup', drop); on(h, 'pointercancel', drop);
    on(h, 'keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && e.target === h && !this.end) { e.preventDefault(); this.idle = 0; this.next ||= this.nearest(); } });
    on(this.$('.fz-r'), 'click', () => this.free());
  }
  nearest() { let b = null, d = 1e9; for (const f of this.food) if (!f.eaten) { const q = Math.hypot(f.x, f.y) + (f.k === 'four' ? 1e3 : 0); if (q < d) { d = q; b = f; } } return b; }
  say(t) { this.$('.fz-i').textContent = t; }
  gulp(f) {
    f.eaten = true; f.in = 0; f.fx = f.x; f.fy = f.y; if (this.next === f) this.next = null; if (this.grab?.f === f) this.grab = null; this.eaten++; this.chew = 1.25; this.sv += 4.2; this.idle = 0; const left = this.food.length - this.eaten;
    sound.knock(.9, 2.4); sound.note(Math.min(9, this.eaten)); this.say(!left ? 'Nothing left. It is looking at you.' : FOOD[f.k][0] + (left === 1 ? ' One thing left.' : '')); if (!left) this.wait = 1.7;
  }
  /** Swallowed: everything that was eaten lies in here, and the page too. */
  inside() {
    this.belly = 1; this.me.visible = false; this.host.classList.add('won'); this.$('.fz-h').textContent = 'It ate you too.'; this.say('Look, here is the page you wanted.'); this.$('.fz-r').hidden = false; this.mat.ink.color.copy(this.col.white); this.mat.ac.color.copy(this.col.ink); sound.ting(.8, 2);
    this.food.forEach((f, i) => { f.x = f.y = 0; const a = i * 2.4; f.vx = Math.cos(a) * 9; f.vy = Math.sin(a) * 9; f.pop = -i * .05; f.wx = 2; f.wz = 2; });
  }
  free() {
    if (!this.belly) return; sound.whoosh(false); this.belly = 0; this.end = 0; this.out = 1; this.me.visible = true; this.host.classList.remove('won'); this.$('.fz-r').hidden = true; this.$('.fz-h').textContent = TITLE; this.say('Excuse me. It was a big meal.'); this.mat.ink.color.copy(this.col.ink); this.mat.ac.color.copy(this.col.ac);
    this.food.forEach((f, i) => { f.x = f.y = 0; f.vx = f.vy = 0; f.late = .75 + i * .11; }); this.eaten = 0; this.wait = 0; this.host.focus({ preventScroll: true }); this.idle = -4;
  }
  update(dt, t) {
    dt = Math.min(dt, .04); const F = this.F, W = this.W, H = this.H, me = this.me, ease = (v) => 1 - Math.exp(-v * dt); if (!F) return;
    if (!this.belly && !this.end && !this.out) this.idle += dt;
    /* nobody feeds it: it helps itself */
    if (this.idle > 6 && !this.next && !this.grab && this.eaten < this.food.length && !calm) { this.next = this.nearest(); this.idle = 1.5; }
    /* what is it after? */
    let prey = this.grab?.f || this.next, pd = 1e9; if (!prey && !this.belly) for (const f of this.food) if (!f.eaten && !(f.late > 0) && f.k !== 'four') { const d = Math.hypot(f.x, f.y); if (d < pd && d < F * .75) { pd = d; prey = f; } } pd = prey ? Math.hypot(prey.x / .75, prey.y) : 1e9;
    const want = this.end ? 1 : this.wait ? .1 : this.next ? soft(F * 2.6, F * .5, pd) * .45 + .55 : prey ? soft(F * 1.5, F * .42, pd) : 0, chewing = this.chew > 0; this.chew = Math.max(0, this.chew - dt);
    { const go = chewing && !this.end ? .16 + .30 * Math.sin(this.chew * 17) : want; this.ov += ((go - this.open) * 170 - this.ov * 17) * dt; this.open += this.ov * dt; this.sv += (-this.sq * 190 - this.sv * 10) * dt; this.sq = clamp(this.sq + this.sv * dt, -.6, .6); }
    if (this.next && !calm) { this.hum -= dt; if (this.hum < 0) { this.hum = .06; sound.magnet(clamp(1 - pd / (F * 2.4))); } }
    /* the eyes follow the food, or the visitor */
    { const [tx, ty] = this.wait || this.end ? [0, 0] : prey ? [prey.x, prey.y] : this.seen1 ? [this.mx, this.my] : [Math.sin(t * .6) * F, Math.sin(t * .9) * F * .4], l = Math.hypot(tx, ty) || 1, r = Math.min(1, l / (F * .8)), k = ease(9); this.look[0] += (tx / l * r - this.look[0]) * k; this.look[1] += (ty / l * r - this.look[1]) * k; const p = prey ? this.open * F * .10 : 0, q = ease(7); this.lx += (tx / l * p - this.lx) * q; this.ly += (ty / l * p - this.ly) * q; }
    this.blink -= dt; if (this.blink < -.16) this.blink = 1.6 + Math.random() * 3.2; this.fat += (this.eaten / this.food.length - this.fat) * ease(4);
    /* swallowing the visitor: the mouth opens over the whole window */
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; this.end = 1e-4; sound.whoosh(true); } }
    if (this.end && !this.belly) { this.end = Math.min(1, this.end + dt / (calm ? .3 : 1.25)); if (this.end >= 1) this.inside(); } if (this.out) { this.out = Math.max(0, this.out - dt / (calm ? .2 : .8)); if (!this.out) { this.sv -= 5; this.chew = .5; sound.repel(.8); } }
    { const e = this.end ? this.end ** 2.6 : this.out ? this.out ** 2 : 0, full = Math.hypot(W, H) / 2 / (F * .13) * 1.15, s = Math.exp(Math.log(full) * e); this.zoom = e; me.scale.set(s, s, 1); this.host.classList.toggle('deep', e > .42); this.gulf.material.uniforms.deep.value = 1 - soft(.25, .9, e); }
    if (this.belly) me.visible = false; else this.shape(t);
    /* the food */
    const n = 2, h = dt / n, mouth = F * (.20 + .12 * this.open);
    for (const f of this.food) {
      const o = f.o; let s = f.size;
      if (this.belly) { /* inside: it all drifts about slowly around the page */
        const i = this.food.indexOf(f), four = f.k === 'four', gx = f.hx, gy = f.hy; f.pop = Math.min(1, (f.pop || 0) + dt / .6); f.vx += ((gx - f.x) * (four ? 14 : 5) - f.vx * 3.4) * dt; f.vy += ((gy + Math.sin(t * .8 + f.ph) * .12 - f.y) * (four ? 14 : 5) - f.vy * 3.4) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z = 0; s *= soft(0, 1, f.pop) * (four ? 1 : .8); { const k = ease(2.4), u = four ? [0, 0, 0] : f.tilt; f.rx += (u[0] + Math.sin(t * .5 + f.ph) * .2 - f.rx) * k; f.ry += (u[1] + Math.sin(t * .4 + i) * .25 - f.ry) * k; f.rz += (u[2] * 1.6 + Math.sin(t * .3 + i * 2) * .2 - f.rz) * k; }
      } else if (f.late > 0) { f.late -= dt; s = 0; f.eaten = false; if (f.late <= 0) { f.late = 0; f.born = 0; const l = Math.hypot(f.hx, f.hy), v = Math.min(11, W * .9); f.vx = f.hx / l * v; f.vy = f.hy / l * v; f.x = f.vx * .01; f.y = f.vy * .01; f.wx = 8; f.wz = 6; f.shy = 1.6; this.sv += 1.6; this.open = .8; sound.knock(.5, 1.4); } }
      else if (f.eaten) { /* down it goes: over the lip, then behind the blue */
        f.in = Math.min(1, f.in + dt / .42); const u = f.in, e = u * u * (3 - 2 * u); f.x = mix(f.fx, 0, e); f.y = mix(f.fy, -F * .02, e) + Math.sin(u * Math.PI) * F * .05; f.z = mix(f.z, -F * .5, e ** 2); s *= mix(1, .12, e); f.rx += dt * 9; f.rz += dt * 6; if (u >= 1) s = 0;
      } else {
        const four = f.k === 'four', g = this.grab?.f === f ? this.grab : null; f.shy = Math.max(0, (f.shy || 0) - dt); const flee = 1 + this.fat * .12, hx = four ? f.hx * flee : f.hx, hy = f.hy, d = Math.hypot(f.x / .75, f.y);
        for (let i = 0; i < n; i++) { let ax, ay;
          if (g) { ax = (g.gx - f.x) * 260 - f.vx * 26; ay = (g.gy - f.y) * 260 - f.vy * 26; }
          else if (this.next === f) { const l = Math.hypot(f.x, f.y) || 1, p = 26 + 34 * soft(F * 2, F * .4, l); ax = -f.x / l * p - f.vx * 2.6 - f.y / l * 7; ay = -f.y / l * p - f.vy * 2.6 + f.x / l * 7; }
          else { const k = four ? 60 : f.shy ? 8 : 2.6, c = four ? 9 : 1.9, wob = calm || four ? 0 : .16; ax = (hx + Math.sin(t * .7 + f.ph) * wob - f.x) * k - f.vx * c; ay = (hy + Math.cos(t * .9 + f.ph) * wob - f.y) * k - f.vy * c; if (!four && !f.shy && d < F * .95) { const l = Math.hypot(f.x, f.y) || 1, p = 60 * soft(F * .95, F * .4, d); ax -= f.x / l * p; ay -= f.y / l * p; } }
          f.vx += ax * h; f.vy += ay * h; f.x += f.vx * h; f.y += f.vy * h; }
        const mxx = W / 2 - s * .4, myy = H / 2 - s * .4; if (Math.abs(f.x) > mxx) { f.x = Math.sign(f.x) * mxx; if (Math.abs(f.vx) > 2) sound.knock(.25, 1); f.vx *= -.55; } if (Math.abs(f.y) > myy) { f.y = Math.sign(f.y) * myy; if (Math.abs(f.vy) > 2) sound.knock(.25, 1); f.vy *= -.55; }
        const live = g || this.next === f; f.z += ((live ? F * .30 : four ? 0 : F * .12) - f.z) * ease(6); if (!f.shy && d < mouth && (!four || live)) this.gulp(f);
        /* it turns with its speed and comes to rest a little askew */
        const [a, b, c] = four ? [0, 0, 0] : f.tilt, sp = live ? .5 : 1; f.wx += ((a + Math.sin(t * .6 + f.ph) * (four ? .04 : .16) - f.rx) * 14 * sp - f.wx * 3.4 - f.vy * .8) * dt; f.wy += ((b + Math.sin(t * .5 + f.ph * 2) * (four ? .10 : .22) - f.ry) * 14 * sp - f.wy * 3.4 + f.vx * .8) * dt; f.wz += ((c - f.rz) * 14 * sp - f.wz * 3.4 - f.vx * .35) * dt; f.rx += f.wx * dt; f.ry += f.wy * dt; f.rz += f.wz * dt;
        if (f.born !== undefined && f.born < 1) { f.born = Math.min(1, f.born + dt / .35); s *= mix(.15, 1, f.born); } if (live) s *= mix(1, four ? .62 : .8, soft(F * 1.1, F * .3, d));
      }
      o.visible = s > .001; if (o.visible) { o.position.set(f.x, f.y, f.z); o.rotation.set(f.rx, f.ry, f.rz); o.scale.setScalar(s); }
    }
  }
  /** Lays the ring, the mouth, the tongue and the eyes for this frame. */
  shape(t) {
    const F = this.F * (1 + this.fat * .13), o = clamp(this.open, -.12, 1.15), q = this.sq, breath = calm ? 0 : Math.sin(t * 2.1) * .006, tr = F * (.112 - .028 * o + this.fat * .012), a = F * (.212 + .062 * o + breath + this.fat * .02) * (1 + q * .55), b = F * (.262 + .058 * o - breath) * (1 - q * .5), P = this.ring.attributes.position, N = this.ring.attributes.normal, hp = this.hole.attributes.position, e = 2 / 2.35;
    const at = (u, out) => { const c = Math.cos(u), s = Math.sin(u); let x = a * Math.sign(c) * Math.abs(c) ** e, y = b * Math.sign(s) * Math.abs(s) ** e; const k = .5 + .5 * (x * this.lx + y * this.ly) / (F * F * .03 + 1e-6); const m = clamp(k, 0, 1); out[0] = x + this.lx * m; out[1] = y + this.ly * m; return out; };
    const p = [0, 0], p1 = [0, 0], p2 = [0, 0]; let k = 0; hp.setXYZ(0, this.lx * .5, this.ly * .5, -tr * .35);
    for (let i = 0; i <= NU; i++) {
      const u = i / NU * TAU; at(u, p); at(u - .02, p1); at(u + .02, p2); let nx = p2[1] - p1[1], ny = p1[0] - p2[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const r = tr * (1 + (this.chew > 0 ? .10 * Math.sin(u * 3 + this.chew * 20) * Math.min(1, this.chew) : 0)); hp.setXYZ(i + 1, p[0], p[1], -tr * .35);
      for (let j = 0; j <= NV; j++, k++) { const v = j / NV * TAU, c = Math.cos(v), s = Math.sin(v); P.setXYZ(k, p[0] + nx * c * r, p[1] + ny * c * r, s * r * .95); N.setXYZ(k, nx * c, ny * c, s); }
    }
    P.needsUpdate = N.needsUpdate = hp.needsUpdate = true; this.gulf.material.uniforms.b.value = b;
    const ia = Math.max(.01, a - tr), ib = Math.max(.01, b - tr), z = 1 - soft(.02, .3, this.zoom); this.tongue.visible = z > .01; this.tongue.scale.set(ia * .86 * z, ib * .52 * z, tr * .5 * z + .001); this.tongue.position.set(this.lx * .4, -ib * (.74 - .10 * o) + this.ly * .4 - (1 - z) * ib, -tr * .12);
    const shut = this.blink < 0 ? Math.abs(this.blink + .08) / .08 : 1, glad = this.chew > 0 ? .55 : 1; for (const e of this.eyes) { at(Math.PI / 2 - e.side * .50, p); const R = F * (.062 + .006 * o); e.position.set(p[0], p[1] + tr * .22, tr * .78); e.scale.set(R, R * Math.max(.07, shut * glad), R); e.pup.position.set(this.look[0] * .40, this.look[1] * .40, .52); }
    this.me.rotation.set(-this.look[1] * .16, this.look[0] * .22, -this.look[0] * .05);
  }
}
