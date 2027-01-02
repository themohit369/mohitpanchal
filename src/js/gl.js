import D, { hexNum } from './live.js';
// One WebGL renderer shared by every 3D panel. Each panel is a plain 2D canvas that receives a copy of the picture.
import { gpu } from './gpu.js';
export const T = gpu ? await import('../lib/three.js') : null; /* only where it can be used */
let C; /** The weight of things, for the tools only. */ export const physics = async () => { C ||= await import('../lib/cannon-es.js'); };
import { sound } from './sound.js';
import { stage } from './stage.js';

export const touch = matchMedia('(pointer:coarse)').matches;
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DPR = Math.min(devicePixelRatio || 1, touch ? 1.75 : 1.5);
const COL = { ink: hexNum(D.look.ink), white: 0xf7f8fc, blue: hexNum(D.look.ac) };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export let ready = false;
/** Where the ink of a letter really starts, read from drawn pixels. */
function inkLeft(s, font) { const c = document.createElement('canvas'); c.width = 400; c.height = 640; const x = c.getContext('2d', { willReadFrequently: true }); x.font = font; x.fillText(s, 100, 460); const d = x.getImageData(0, 0, 400, 640).data; for (let i = 0; i < 400; i++) for (let j = 0; j < 640; j++) if (d[(j * 400 + i) * 4 + 3] > 127) return i - 100; return 0; }
export const HEAD = '"Chambal Sans"'; // heading font for text drawn on a canvas
let R, env;
if (T) try {
  R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = !touch; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.NoToneMapping; R.debug.checkShaderErrors = false; /* asking for errors makes the page wait for every shader */
  // Studio light: a few soft boxes, baked once into an environment map.
  const s = new T.Scene(), box = (w, h, x, y, z, p, c = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(p), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.background = new T.Color(0x8f97ad);
  box(9, 5, 0, 9, 1, 7); box(3, 9, -9, 2, 3, 4); box(2, 9, 9, 1, 2, 3, 0xffe2d6); box(10, 2, 0, -8, 3, .5); box(7, 1.2, 0, 3, 10, 5);
  env = new T.PMREMGenerator(R).fromScene(s, .03).texture;
  ready = true;
} catch (e) { console.warn('3D is not available here, showing the plain version.', e); }

/* ---------- light on every machine (28 Dec 23:00, the site hung on gaming laptops) ----------
   gfx.k: how fine the 3D pictures are, 1 to .5. Most Windows laptops show the browser with the small graphics chip in the processor, so those start lower; whoever is slow goes down within a second, whoever is quick for long may go up again once. */
export const gfx = { k: 1, name: '' }; let slow = 0, quick = 0, wait1 = 2.5, raised = false;
if (ready) { try { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); gfx.name = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { /* no name, no guess */ } let was = 0; try { was = +sessionStorage.gfx || 0; } catch { /* private window */ } gfx.k = was || (/Intel|UHD|Iris|Radeon\(TM\)( Vega)?( \d+)?( Graphics|M\b)|Vega \d|Basic Render|SwiftShader|llvmpipe/i.test(gfx.name) ? .8 : 1); lite(); }
function lite() { document.documentElement.classList.toggle('lite', gfx.k < .7); }
function grade(k) { gfx.k = Math.min(1, Math.max(.5, k)); slow = quick = 0; wait1 = .8; try { sessionStorage.gfx = gfx.k; } catch { /* private window */ } lite(); for (const v of views) v.stale = true; } /* a new size empties a canvas: each view takes it in the moment before it is drawn again (tick), so nothing is ever seen empty */
function watch(dt, drew) { if (wait1 > 0) { wait1 -= dt; return; } if (!drew || dt > .5 || document.hidden) return; slow = slow * .85 + dt * .15; if (slow > .027 && gfx.k > .5) grade(gfx.k * Math.max(.7, Math.sqrt(.018 / slow))); else if (dt < .0185) { quick += dt; if (quick > 12 && gfx.k < 1 && !raised) { raised = true; grade(gfx.k * 1.25); } } else quick = 0; }
/** Shaders are made ready beside the page, never in the middle of a frame: until then the view is simply not drawn. */
export function okay(v, R) {
  if (v.ok) return true; if (v.ask) return false; const l = v.warm ? v.warm() : v.scene.children.length ? [[v.scene, v.camera]] : null; if (!l) return true; v.ask = true;
  const was = R.getRenderTarget(), all = l.map(([s, c, t]) => { R.setRenderTarget(t || null); return R.compileAsync(s, c); }); R.setRenderTarget(was); const go = () => { v.ok = true; v.force = true; }; Promise.all(all).then(go, go); return false;
}
let bw = 0, bh = 0;
/** Draws a scene and copies it into the view's own canvas. */
function paint(v) {
  const c = v.canvas, w = c.width, h = c.height;
  if (!w || !h || !okay(v, v.glx || R)) return;
  if (v.glx) { v.glx.setRenderTarget(null); v.glx.clear(); if (v.draw) v.draw(v.glx, w, h); else v.glx.render(v.scene, v.camera); return; } /* it has a canvas of its own: nothing to copy */
  if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); R.setSize(bw, bh, false); }
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
  const q = v.patch, k = w / v.w, x = q ? Math.max(0, Math.floor(q[0] * k) - 2) : 0, y = q ? Math.max(0, Math.floor(q[1] * k) - 2) : 0, W = q ? Math.min(w - x, Math.ceil(q[2] * k) + 4) : w, H = q ? Math.min(h - y, Math.ceil(q[3] * k) + 4) : h; /* patch: only this piece has changed */
  if (q) R.setScissor(x, h - y - H, W, H);
  R.clear(); if (v.draw) v.draw(R, w, h); /* a view that develops its own picture */ else R.render(v.scene, v.camera);
  v.g.clearRect(x, y, W, H); v.g.drawImage(R.domElement, x, bh - h + y, W, H, x, y, W, H);
}
/** Draws a scene once into a texture that stays. */
export const once = (scene, camera, target) => { R.setRenderTarget(target); R.render(scene, camera); R.setRenderTarget(null); };
const views = new Set();
export class View {
  constructor(canvas, fov = 30, far = 100) {
    this.canvas = canvas; const kind = T && this.constructor.OWN; if (kind && canvas.clientWidth) { try { const r = this.glx = new T.WebGLRenderer({ canvas, alpha: true, antialias: !!kind.aa, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setClearColor(0, 0); r.toneMapping = T.NoToneMapping; r.debug.checkShaderErrors = false; } catch { this.glx = null; } }
    if (!this.glx) this.g = canvas.getContext('2d'); if (T) { this.scene = new T.Scene(); this.scene.environment = this.glx ? null : env; this.camera = new T.PerspectiveCamera(fov, 1, .1, far); } this.seen = false; this.first = true; this.px = this.py = 0; this.over = false;
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(canvas);
    this.io = new IntersectionObserver((e) => { const x = e[e.length - 1]; this.seen = x.isIntersecting; if (this.first && x.intersectionRatio >= .25) { this.first = false; this.enter?.(); } }, { threshold: [0, .25] });
    this.io.observe(canvas); views.add(this);
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; const k = this.dpr || Math.max(.75, DPR * gfx.k), a = Math.round(w * k), b = Math.round(h * k); if (this.glx) this.glx.setSize(a, b, false); else { this.canvas.width = a; this.canvas.height = b; }
    if (T) this.camera.aspect = w / h; this.resize?.(); if (T) this.camera.updateProjectionMatrix(); this.force = true;
  }
  track(el) {
    const move = (e) => { const r = this.canvas.getBoundingClientRect(); this.px = ((e.clientX - r.left) / r.width) * 2 - 1; this.py = 1 - ((e.clientY - r.top) / r.height) * 2; this.over = true; };
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move);
    el.addEventListener('pointerleave', () => { this.over = false; }); el.addEventListener('pointercancel', () => { this.over = false; });
  }
  /** Pointer position on the z = 0 plane. */
  at(out = new T.Vector3()) {
    out.set(this.px, this.py, .5).unproject(this.camera).sub(this.camera.position);
    return out.multiplyScalar(-this.camera.position.z / out.z).add(this.camera.position);
  }
  dispose() {
    views.delete(this); this.ro.disconnect(); this.io.disconnect(); if (this.glx) { const r = this.glx; setTimeout(() => { r.dispose(); r.forceContextLoss(); }, 0); }
    this.scene?.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
  }
}
export function tick(dt, t) { let drew = false; for (const v of [...views]) if (v.seen && v.w) { if (v.stale && (v.ok || v.glx)) { v.stale = false; v.fit(); } const same = v.update(dt, t) === false; if (!same || v.force) { v.force = false; if (T) { paint(v); drew = true; } } } watch(dt, drew); /* a view that says false looks just like the last frame: nothing is drawn */ }
export function clearViews() { [...views].forEach((v) => v.dispose()); }

/* ---------- shapes ---------- */
function pill(w, h, d, r = h / 2) {
  const pts = [], x = w / 2 - r, y = h / 2 - r, N = 18;
  [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]].forEach(([cx, cy, q]) => { for (let i = 0; i <= N; i++) { const a = (q + i / N) * Math.PI / 2, p = new T.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r), l = pts[pts.length - 1]; if ((!l || l.distanceTo(p) > 1e-3) && (!pts[0] || pts[0].distanceTo(p) > 1e-3)) pts.push(p); } });
  const s = new T.Shape(pts);
  const b = Math.min(.12, d * .35, r * .7), g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 8, curveSegments: 36 });
  g.translate(0, 0, -d / 2 + b); return g;
}
const plastic = (color, rough = .32) => new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, clearcoat: .7, clearcoatRoughness: .22, envMapIntensity: .62 });

/** The stone of the page as a heavy body in a world of loose things: whatever it hits is knocked away, and each hit slows the stone a little. */
class Hard {
  constructor(world, canvas) {
    this.c = canvas; this.b = new C.Body({ type: C.Body.KINEMATIC, mass: 0 }); this.v = new C.Vec3(); [[-.42, .46], [0, .54], [.42, .46]].forEach(([y, r]) => { const s = new C.Sphere(r); s.own = [y, r]; this.b.addShape(s, new C.Vec3(0, y, 0)); }); this.b.position.set(0, 90, 0); world.addBody(this.b);
    this.b.addEventListener('collide', (e) => { const f = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (f < 1 || !this.u || !e.body.mass) return; const n = e.contact.ni, s = (e.contact.bi === this.b ? -1 : 1) * f * Math.min(.3, e.body.mass * .12) * this.u; stage.hit[0] += n.x * s; stage.hit[1] -= n.y * s; });
  }
  /** H: how high the picture is in units of its world. */
  move(H, dt, t) {
    const s = stage.stone, b = this.b, r = this.c.getBoundingClientRect(), u = this.u = r.height / H, near = s && s.on && s.front && t - s.t < .3 && s.x > r.left - 200 && s.x < r.right + 200 && s.y > r.top - 200 && s.y < r.bottom + 200; if (!near) { b.position.set(0, 90, 0); b.velocity.setZero(); this.out = true; return; }
    const x = (s.x - r.left - r.width / 2) / u, y = (r.top + r.height / 2 - s.y) / u, k = s.unit / u; if (Math.abs(k - (this.k || 0)) > .01) { this.k = k; b.shapes.forEach((q, i) => { q.radius = q.own[1] * k; q.updateBoundingSphereRadius(); b.shapeOffsets[i].set(0, q.own[0] * k, 0); }); b.updateBoundingRadius(); b.aabbNeedsUpdate = true; }
    if (this.out || Math.hypot(x - b.position.x, y - b.position.y) > 9) { this.out = false; b.position.set(x, y, 0); b.velocity.setZero(); } else { const q = 1 / Math.max(dt, .008); b.velocity.set(clamp((x - b.position.x) * q, -60, 60), clamp((y - b.position.y) * q, -60, 60), 0); } b.position.z = 0; b.quaternion.set(s.q.x, s.q.y, s.q.z, s.q.w); b.aabbNeedsUpdate = true;
  }
}

/** Tools: every tool is a solid pill. They drop in, pile up, and can be pushed, dragged and thrown. */
export class Pile extends View {
  constructor(canvas, host, groups) {
    super(canvas, 24); this.items = []; this.pick = -1; this.groups = groups; this.v = new T.Vector3();
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-3, 8, 10); this.scene.add(sun);
    this.world = new C.World(); this.world.gravity.set(0, -30, 0); this.world.solver.iterations = 12; this.world.defaultContactMaterial.friction = .35; this.world.defaultContactMaterial.restitution = .22;
    this.walls = [new C.Body({ mass: 0 }), new C.Body({ mass: 0 }), new C.Body({ mass: 0 })];
    this.walls.forEach((b) => { b.addShape(new C.Plane()); this.world.addBody(b); });
    this.walls[0].quaternion.setFromEuler(-Math.PI / 2, 0, 0); this.walls[1].quaternion.setFromEuler(0, Math.PI / 2, 0); this.walls[2].quaternion.setFromEuler(0, -Math.PI / 2, 0);
    this.ball = new C.Body({ type: C.Body.KINEMATIC, mass: 0 }); this.ball.addShape(new C.Sphere(.55)); this.ball.position.set(0, 90, 0); this.world.addBody(this.ball);
    this.track(host);
    host.addEventListener('pointerdown', () => { if (stage.stone?.over) return; const p = this.at(); this.held = this.items.find((o) => { const l = o.b.pointToLocalFrame(new C.Vec3(p.x, p.y, 0)); return Math.abs(l.x) < o.w / 2 && Math.abs(l.y) < .55; }); if (this.held) { sound.click(); if (touch) this.held.b.velocity.y += 9; } });
    this.up = () => { this.held = null; }; addEventListener('pointerup', this.up); host.addEventListener('pointercancel', this.up);
  }
  build() {
    const g = document.createElement('canvas').getContext('2d'), F = '600 64px "Chambal Sans",sans-serif';
    let n = 0;
    this.groups.forEach((grp, gi) => grp.tools.forEach((name) => {
      g.font = F; const tw = g.measureText(name).width, w = Math.max(1.5, tw / 64 * .46 + .95), H = .96, i = n++;
      const c = document.createElement('canvas'), S = 128; c.width = Math.ceil((w - .3) * S); c.height = Math.ceil(.7 * S);
      const x = c.getContext('2d'); x.font = `600 ${.46 * S}px "Chambal Sans",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(name, c.width / 2, c.height / 2 + 3);
      const map = new T.CanvasTexture(c); map.anisotropy = 4;
      const group = new T.Group(), mat = plastic(COL.white, .4), label = new T.MeshBasicMaterial({ map, transparent: true, color: COL.ink });
      const face = new T.Mesh(new T.PlaneGeometry(w - .3, .7), label); face.position.z = .262;
      group.add(new T.Mesh(pill(w, H, .5), mat), face);
      const b = new C.Body({ mass: w * .5, linearDamping: .08, angularDamping: .25 }), r = H / 2, k = Math.max(2, Math.ceil((w - H) / .3) + 1);
      for (let j = 0; j < k; j++) b.addShape(new C.Sphere(r), new C.Vec3(-(w / 2 - r) + (w - H) * j / (k - 1), 0, 0));
      b.linearFactor.set(1, 1, 0); b.angularFactor.set(0, 0, 1); b.updateMassProperties();
      b.addEventListener('collide', (e) => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 2.2 && this.seen) sound.knock(v / 16, .7 + w * .16); });
      this.world.addBody(b); this.scene.add(group); this.items.push({ g: group, b, mat, label, w, gi, i });
    }));
    this.resize(); this.place(); this.colour(true);
  }
  resize() {
    const base = this.w < 700 ? 43 : clamp(this.w / 21, 46, 74), area = this.items.reduce((s, o) => s + o.w, 0), U = area ? Math.max(24, Math.min(base, Math.sqrt(this.w * this.h * (this.w < 700 ? .5 : .56) / area))) : base; /* more tools, smaller pills: all of them stay in the box */ this.H = this.h / U; this.W = this.w / U;
    this.camera.position.z = this.H / 2 / Math.tan(12 * Math.PI / 180); this.camera.lookAt(0, 0, 0);
    this.walls[0].position.y = -this.H / 2 + .12; this.walls[1].position.x = -this.W / 2 + .12; this.walls[2].position.x = this.W / 2 - .12;
    if (this.items.length) this.items.forEach(({ b, w }) => { b.position.x = clamp(b.position.x, -this.W / 2 + w / 2, this.W / 2 - w / 2); b.position.y = Math.max(b.position.y, -this.H / 2 + .6); });
  }
  place() { this.items.forEach(({ b, w, i }) => { const m = this.W / 2 - w / 2 - .3; b.position.set(clamp((((i * 7) % 11) / 10 * 2 - 1) * m, -m, m), this.H / 2 + 1.5 + i * .85, 0); b.quaternion.setFromEuler(0, 0, ((i * 37) % 60 - 30) / 60); b.velocity.setZero(); }); }
  enter() { document.fonts.load('600 40px "Chambal Sans"').finally(() => { if (views.has(this)) this.build(); }); }
  choose(n) { this.pick = n; this.colour(); this.items.forEach((o) => { if (n < 0 || o.gi === n) { o.b.velocity.y += 9 + Math.random() * 6; o.b.angularVelocity.z += (Math.random() - .5) * 7; } }); }
  colour(now) {
    this.items.forEach((o) => {
      const hot = this.pick >= 0 && o.gi === this.pick, dark = this.pick < 0 && o.i % 5 % 2 === 1;
      o.c = new T.Color(hot ? COL.blue : dark ? 0x2f2f2f : this.pick < 0 ? COL.white : 0x232323); o.l = new T.Color(hot || dark ? 0xffffff : this.pick < 0 ? COL.ink : 0x959595); if (now) { o.mat.color.copy(o.c); o.label.color.copy(o.l); }
    });
  }
  update(dt, t) {
    dt = Math.min(dt, 1 / 30); (this.stone ||= new Hard(this.world, this.canvas)).move(this.H, dt, t); const p = this.at(this.v), s = 1 / Math.max(dt, .008), b = this.ball;
    if (this.held) { const h = this.held.b; h.velocity.set(clamp((p.x - h.position.x) * 14, -40, 40), clamp((p.y - h.position.y) * 14, -40, 40), 0); }
    if (this.over && !this.held && !touch && !stage.stone?.grip) { if (b.position.y > 50) b.position.set(p.x, p.y, 0); b.velocity.set(clamp((p.x - b.position.x) * s, -28, 28), clamp((p.y - b.position.y) * s, -28, 28), 0); } else { b.position.set(0, 90, 0); b.velocity.setZero(); }
    this.world.step(1 / 60, dt, 2); const k = 1 - Math.exp(-dt * 7);
    for (const o of this.items) { o.b.position.z = 0; o.g.position.copy(o.b.interpolatedPosition); o.g.position.z = 0; o.g.quaternion.copy(o.b.interpolatedQuaternion); o.mat.color.lerp(o.c, k); o.label.color.lerp(o.l, k); }
    let moved = !!this.held || !this.items.length; for (const o of this.items) { const q = o.g.position, r = o.b.interpolatedQuaternion, w = o.was ||= [9e9, 0, 0]; if (Math.abs(q.x - w[0]) + Math.abs(q.y - w[1]) + Math.abs(r.z - w[2]) * 2 > .008 || Math.abs(o.mat.color.r - o.c.r) > .004) moved = true; } if (moved) for (const o of this.items) o.was = [o.g.position.x, o.g.position.y, o.b.interpolatedQuaternion.z]; return moved ? undefined : false;
  }
  dispose() { removeEventListener('pointerup', this.up); super.dispose(); }
}


/* ---------- pictures ---------- */
const texLoader = T && new T.TextureLoader(), texes = new Map();
export function tex(url) {
  if (!texes.has(url)) { const t = texLoader.load(url, () => { t.ok = true; dirty = true; }); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; texes.set(url, t); }
  return texes.get(url);
}
const dropTex = (u) => { texes.get(u)?.dispose(); texes.delete(u); };
export const freeTex = (keep) => { for (const [u, t] of texes) if (u.includes('/l/') && !keep.has(u)) { t.dispose(); texes.delete(u); } };
let dirty = true;
const ROUND = `float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`;

/**
 * Very big flat type, the way the live site does it: it comes out of frosted glass on every arrival, and after that the letters behave like liquid under the
 * mouse. They are pulled along on a soft springy surface, blur a touch, split slightly in colour and settle back. No visible shape, no change of colour.
 */
const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* i and t of the big name, one shape: as two letters the i stood 1px above the bar of the t on phones */
const IT = ['M60.6 0V540.8H163.4V0ZM112 617.2Q86.6 617.2 68.3 635.5Q50 653.8 50 679.2Q50 705.4 68.3 723.3Q86.6 741.2 112 741.2Q138.2 741.2 156.1 723.3Q174 705.4 174 679.2Q174 653.8 156.1 635.5Q138.2 617.2 112 617.2Z', 'M89.4 676H192.2V148Q192.2 116.4 205 100Q217.8 83.6 242.4 83.6Q265.4 83.6 276.4 84.5Q287.4 85.4 296.8 87.2L315.6 6.8Q302.6 3.8 291.3 1.9Q280 0 268.7 -0.6Q257.4 -1.2 242.4 -1.2Q168.6 -1.2 129 37.4Q89.4 76 89.4 148ZM11.8 464.4V540.8H308.2V464.4Z'];
export class Liquid extends View {
  constructor(canvas, host, text, { color = COL.ink, paper = 0xffffff, urls = null, win = null, low = 0, like = null, up = false, words = null } = {}) {
    super(canvas); this.words = words; this.dpr = Math.min(devicePixelRatio || 1, 2); this.host = host; this.text = text; this.win = win; this.up = up; this.low = low; this.like = like; this.urls = urls; this.n = 0; this.pt = 0; this.age = -1; this.shown = 0; this.marks = [];
    if (!T) { const none = () => {}, v = (value) => ({ value }); this.sheet = canvas; this.fill = '#' + color.toString(16).padStart(6, '0'); this.map = { dispose: none }; this.flow = { dispose: none, image: {} }; this.spot = { set: none, lerp: none }; this.near = 0; this.last = null; this.rest = true;
      this.mat = { uniforms: { size: v({ set: none }), unit: v(1), t: v(0), near: v(0), k: v(0), open: v(0), box: v({ set(x, y, z, w) { Object.assign(this, { x, y, z, w }); } }) } }; this.track(host); document.fonts.load(`500 40px ${HEAD}`).then(() => { if (this.w) this.resize(); }).catch(none); this.fit(); return; }
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); this.sheet = document.createElement('canvas'); this.map = new T.CanvasTexture(this.sheet); this.map.minFilter = T.LinearMipmapLinearFilter; this.map.colorSpace = T.NoColorSpace;
    this.flow = new T.DataTexture(new Uint16Array(4), 1, 1, T.RGBAFormat, T.HalfFloatType); this.flow.minFilter = this.flow.magFilter = T.LinearFilter; this.spot = new T.Vector2(); this.near = 0; this.last = null;
    const raw = (c) => new T.Color(c).convertLinearToSRGB(), v = (value) => ({ value });
    this.mat = new T.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { a: v(this.map), f: v(this.flow), size: v(new T.Vector2(1, 1)), spot: v(this.spot), unit: v(1), t: v(0), near: v(0), fg: v(raw(color)), bg: v(raw(paper)), box: v(new T.Vector4()), pa: v(null), pb: v(null), k: v(0), open: v(0), rad: v(16) }, vertexShader: QUAD,
      fragmentShader: `uniform sampler2D a,f,pa,pb;uniform vec2 size,spot;uniform vec3 fg,bg;uniform float unit,t,near,k,open,rad;uniform vec4 box;varying vec2 u;${ROUND}
        float word(vec2 q,float soft){return textureLod(a,q/size,soft).a;}
        float wave(vec2 p){return sin(p.x*7.+sin(p.y*5.+k*3.)*1.4)*.5+sin(p.y*9.-p.x*3.)*.5;}
        void main(){
          vec2 x=u*size;
          float front=mix(-.3,1.45,t)+.05*sin(u.y*3.+1.),d=(u.x-front)/.2,swell=exp(-d*d);
          float frost=smoothstep(-.4,.9,d),seen=1.-smoothstep(.3,1.5,d);
          vec2 off=vec2(-2.*d*swell*.022*unit,-swell*.016*unit);
          vec2 move=texture2D(f,u).xy,to=x-spot;float reach=.1*unit,pulled=length(move)/unit;
          float hot=near*exp(-dot(to,to)/(reach*reach));off-=move+to*.12*hot;
          frost=max(frost,smoothstep(.006,.05,pulled)*.22);
          vec3 c;
          if(frost<.004&&swell<.01&&hot<.004&&pulled<.0004)c=vec3(word(x,0.));
          else{vec3 sum=vec3(0.),weight=vec3(0.);
            for(int i=0;i<12;i++){float s=(float(i)+.5)/12.,g=float(i)*2.39996,q=sqrt(s)*frost*.012*unit;
              vec3 w=vec3(smoothstep(.75,.0,s),1.-abs(s*2.-1.),smoothstep(.25,1.,s));
              sum+=w*word(x+off*(1.+(s-.5)*.24)+vec2(cos(g),sin(g))*q,frost*4.);weight+=w;}
            c=sum/weight*seen;}
          float cover=max(max(c.r,c.g),c.b);
          vec4 o=vec4(fg*c+bg*(cover-c),cover);
          if(box.z>0.&&open>.002){
            vec2 y=x-move*.6,w=vec2(y.x,size.y-y.y)-box.xy,h=box.zw*.5;float cut=box.w*(1.-open);
            float e=rr(w-h-vec2(0.,cut*.5),vec2(h.x,h.y-cut*.5+.01),min(rad,h.y-cut*.5)),al=1.-smoothstep(-.75,.75,e);
            if(al>0.){vec2 v=vec2(w.x/box.z,1.-w.y/box.w);float n=wave(v*vec2(1.33,1.)*.55),g=smoothstep(0.,1.,k*1.6-(v.y*.35+n*.12+.1));vec2 b=vec2(n,1.)*.2;vec2 zz=(1.12-.12*open)*vec2(1.,min(1.,box.w/box.z/.75)); /* cut, never squeezed */
              vec3 A=texture2D(pa,(v-.5)*(zz-g*.1*zz)+.5+b*g*.5).rgb,B=texture2D(pb,(v-.5)*zz+.5-b*(1.-g)*.5).rgb;o+=vec4(mix(A,B,g),1.)*al*(1.-o.a);}
          }
          gl_FragColor=o;
        }`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, premultipliedAlpha: true });
    if (urls) { this.mat.uniforms.pa.value = tex(urls[0]); this.mat.uniforms.pb.value = tex(urls[1]); }
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.mat)); this.track(host);
    document.fonts.load(`500 40px ${HEAD}`).then(() => { if (this.w) this.resize(); }).catch(() => {});
  }
  /** Draws the words so that their ink runs exactly from the first to the last column line. */
  resize() {
    const { w, h } = this, c = this.sheet, x = c.getContext('2d'), css = getComputedStyle(document.documentElement), pad = parseFloat(css.getPropertyValue('--pad')) || 24, u = parseFloat(css.getPropertyValue('--u')) || 24, two = w < 700, lines = this.up || this.words && two ? this.text.split(' ') : [this.text], font = (s) => `500 ${s}px ${HEAD},"Hello Hindi","Helvetica Neue",Arial,sans-serif`, bits = (l) => l.match(/[\u0900-\u097f]+|[^]/gu) /* Hindi letters join: the word is measured and drawn in one piece */;
    c.width = this.canvas.width; c.height = this.canvas.height; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.fillStyle = this.fill || '#fff'; x.textBaseline = 'alphabetic'; x.font = font(100);
    const lay = (l) => { const b = bits(l), at = b.map((_, i) => { const a = b.slice(0, i + 1).join(''); return x.measureText(a).width - x.measureText(b[i]).width - i * 3 - (a.split('it').length - 1) * 4.5; } /* 3% tighter, 2 Jan 2027; before: - i * 5.5, and i and t touched */), last = x.measureText(b[b.length - 1]), first = inkLeft(b[0], font(400)) / 4; return { l, at, first, wide: at[at.length - 1] + last.actualBoundingBoxRight - first }; }, set = lines.map(lay), fit = (list) => 100 * (w - pad * 2) / Math.max(...list.map((s) => s.wide));
    /* `like`: as large as the name on the home page (a text to measure, or a function that gives the size) */
    const same = typeof this.like === 'function' ? this.like(w, pad) : this.like ? Math.min(fit([this.like].map(lay)), two ? 1e4 : innerHeight * .36) : 0;
    const size = Math.min(fit(set), same || (this.up ? 1e4 : this.win ? (two ? 1e4 : h * .36) : h * .98)), Z = this.words && same || size, LH = Z * (this.up ? .77 : lines.length > 1 && this.words ? 1 /* the foot of the y stays clear of the line below, 1 Jan 2027 */ : /[gjpqy]/.test(lines[0]) ? .98 : .88), cap = Z * .73; if (!(size > 0)) return; /* no room measured yet */ const tail = this.words || /[gjpqy]/.test(lines[lines.length - 1]) ? Z * .21 : 0;
    const pic = two && this.win && !this.up ? Math.round((w - pad * 2) * .75) : 0, above = 78, head = this.up ? Math.max(6, Math.ceil(Z * .045)) : 0 /* room for the dot of the i */, over = this.words && !two ? Math.max(48, Math.ceil(Z * .28) + 10) : 0 /* room above the letters: the vowel sign of the Hindi greeting stands well over them (it was cut off, 1 Jan 2027 15:44); the same for every greeting, so nothing jumps */, base = over ? over + cap : this.up ? head + cap + (lines.length - 1) * LH : pic ? above + pic + 24 + cap + (lines.length - 1) * LH : this.win ? h - this.low : (h + cap + (lines.length - 1) * LH - tail) / 2; x.font = font(size); this.marks = []; this.set = [];
    set.forEach((s, n) => { const y = base - (lines.length - 1 - n) * LH; this.set.push({ x: pad, y: y - cap, w: s.wide * size / 100, h: cap }); bits(s.l).forEach((ch, i) => { const X = pad + (s.at[i] - s.first) * size / 100; const B = bits(s.l); if (ch === 'i' && B[i + 1] === 't') { const k = size / 1000, p = new Path2D(); p.addPath(new Path2D(IT[0]), new DOMMatrix([k, 0, 0, -k, X, y])); p.addPath(new Path2D(IT[1]), new DOMMatrix([k, 0, 0, -k, pad + (s.at[i + 1] - s.first) * size / 100, y])); x.fill(p); } else if (!(ch === 't' && B[i - 1] === 'i')) x.fillText(ch, X, y); if (ch !== ' ') this.marks.push([X, y - cap / 2]); }); });
    if (this.words) this.canvas.style.setProperty('--mx', (two ? 0 : pad + (set[0].at[4] - set[0].first) * size / 100 - size * .02) + 'px');
    if (same) { this.size = size; this.canvas.parentElement.style.height = Math.round(cap + (lines.length - 1) * LH + tail + (this.up ? head + 6 : two ? 32 : over ? over + 8 : 56)) + 'px'; }
    this.map.dispose(); this.map.needsUpdate = true; this.cap = cap; const U = this.mat.uniforms; U.size.value.set(w, h); this.unit = U.unit.value = size / .216;
    this.cols = Math.max(2, Math.round(72 * w / this.unit)); this.rows = Math.max(2, Math.round(72 * h / this.unit)); this.pull = new Float32Array(this.cols * this.rows * 2); this.speed = new Float32Array(this.cols * this.rows * 2);
    this.flow.dispose(); Object.assign(this.flow.image, { data: new Uint16Array(this.cols * this.rows * 4), width: this.cols, height: this.rows }); this.flow.needsUpdate = true;
    
    if (this.up) { this.size = size; this.base = base; } else if (pic) { /* phones: the corner name, the picture under it (`above`), then the name, then the text */
      Object.assign(this.win.style, { left: pad + 'px', top: above + 'px', width: w - pad * 2 + 'px', height: pic + 'px' }); U.box.value.set(pad, above, w - pad * 2, pic); const st = this.host.style; this.seat(pad, above, w - pad * 2, pic); st.setProperty('--nb', base + 'px'); st.setProperty('--hh', base + 160 + 'px');
    } else if (this.win) {
      const top = base - cap - (lines.length - 1) * LH, room = top - u - (two ? 124 : 76), cw = (w - pad * 2 + 24) / 12, wide = (n) => cw * n - 24, most = [6, 5, 4, 3].find((n) => wide(n) * .69 <= room) || 3, /* whole columns: as many as the height allows, at most 8% of the picture's height may be cut */ W = two ? Math.min(w - pad * 2, room / .75) : wide(most), H = two ? W * .75 : Math.min(W * .75, Math.max(room, W * .69)), X = w - pad - W, Y = top - (two ? 24 : u) - H;
      Object.assign(this.win.style, { left: X + 'px', top: Y + 'px', width: W + 'px', height: H + 'px' }); U.box.value.set(X, Y, W, H); this.seat(X, Y, W, H); this.host.style.setProperty('--nt', h - top + (two ? 24 : u) + 'px');
    }
  }
  enter() { this.age = this.shown = 0; }
  /** Another greeting: the word fades, the new one comes up in the same place and swings a little, as if the surface had been touched. "Say" stays. */
  say(text) {
    const el = this.canvas; el.classList.add('off');
    setTimeout(() => { if (!el.isConnected) return; this.text = text; this.resize(); this.force = true; el.classList.remove('off'); if (!this.speed) return;
      const two = this.w < 700, from = parseFloat(el.style.getPropertyValue('--mx')); for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { const x = (c + .5) * this.w / this.cols, y = (r + .5) * this.h / this.rows; if ((two ? y : x) > from + this.unit * .03) this.speed[(r * this.cols + c) * 2 + 1] = Math.sin(x / this.unit * 9) * this.unit * .22; } this.rest = false; }, 150);
  }
  /** Tells the stone which place in the hero to keep free. */
  keep() { const f = this.frame, c = (f ? this.canvas.parentElement : this.canvas).getBoundingClientRect(), b = this.mat.uniforms.box.value, B = f ? { x: f[0] - c.left, y: f[1] - this.canvas.parentElement.offsetTop, z: f[2], w: f[3] } : b, s = this.set, l = s[s.length - 1], N = f && f[4]; if (l) stage.name = [c.left + s[0].x, c.top + scrollY + (N ? N[0] : s[0].y - 8), c.left + (N ? N[1] : Math.max(...s.map((v) => v.x + v.w))), c.top + scrollY + (N ? N[2] : l.y + l.h * 1.3), c.left + B.x, c.top + scrollY + B.y, c.left + B.x + B.z, c.top + scrollY + B.y + B.w]; }
  /** Tells the page where the picture sits, for what is placed on it. */
  seat(...v) { ['--wx', '--wy', '--ww', '--wh'].forEach((k, i) => this.host.style.setProperty(k, v[i] + 'px')); }
  /** Moves the surface on by one frame: every point sits on a soft spring and tugs at its neighbours. */
  stir(dt) {
    if (!T) return;
    const { pull, speed, cols, rows, unit, spot } = this, m = this.over ? { x: (this.px * .5 + .5) * this.w, y: (this.py * .5 + .5) * this.h } : null, cell = this.w / cols, wide = unit * .085, most = unit * .05;
    if (m) { if (this.near < .05) spot.set(m.x, m.y); else spot.lerp(m, 1 - Math.exp(-9 * dt)); } this.near += ((m ? 1 : 0) - this.near) * (1 - Math.exp(-5 * dt));
    const lim = (v, a) => Math.max(-a, Math.min(a, v)), dx = m && this.last ? lim(m.x - this.last.x, most) : 0, dy = m && this.last ? lim(m.y - this.last.y, most) : 0; this.last = m;
    if (!dx && !dy && this.rest) return; let top = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 2, l = c ? i - 2 : i, e = c < cols - 1 ? i + 2 : i, d = r ? i - cols * 2 : i, a = r < rows - 1 ? i + cols * 2 : i; let push = 0;
      if (dx || dy) { const x = (c + .5) * cell - m.x, y = (r + .5) * cell - m.y; push = Math.exp(-(x * x + y * y) / (wide * wide)) * 4.6; }
      for (let k = 0; k < 2; k++) speed[i + k] += (-46 * pull[i + k] + 46 * (pull[l + k] + pull[e + k] + pull[d + k] + pull[a + k] - 4 * pull[i + k]) - 7 * speed[i + k]) * dt + push * (k ? dy : dx);
    }
    const out = this.flow.image.data;
    for (let i = 0; i < pull.length; i++) { pull[i] = lim(pull[i] + speed[i] * dt, most * 1.3); top = Math.max(top, Math.abs(pull[i]), Math.abs(speed[i]) * .1); out[i * 2 - (i % 2)] = T.DataUtils.toHalfFloat(pull[i]); }
    this.rest = top < .02; if (this.rest) { pull.fill(0); speed.fill(0); out.fill(0); } this.flow.needsUpdate = true;
  }
  update(dt, t) {
    if (this.age >= 0 && t - this.clock > .4 && !this.win) this.age = 0; this.clock = t; if (this.age === -1) return;
    const U = this.mat.uniforms, step = Math.min(dt, .033); this.age += Math.min(dt, .1); this.shown += dt;
    if (this.win && !document.body.classList.contains('go')) { this.age = this.shown = 0; return; } /* the hero starts when the loader has gone */
    U.t.value = calm ? 1 : 1 - (1 - clamp(this.age / 2.4)) ** 3; U.open.value = calm ? 1 : 1 - (1 - clamp((this.shown - .5) / 1.3)) ** 4; if (this.win && !this.done) { this.keep(); this.host.style.setProperty('--made', clamp(U.open.value * 3 - 1.6)); this.done = U.open.value >= 1; }
    this.stir(step); U.near.value = this.near < .004 ? 0 : this.near;
    if (this.over && !touch) { const X = (this.px * .5 + .5) * this.w, Y = (.5 - this.py * .5) * this.h, i = this.marks.findIndex(([x, y], n) => X >= x && X < (this.marks[n + 1]?.[0] > x ? this.marks[n + 1][0] : this.w) && Math.abs(Y - y) < this.cap * .6); if (i !== this.on && i >= 0) sound.note(i); this.on = i; }
    if (this.urls) {
      this.pt += dt; const N = this.urls.length, hold = 2.4, melt = 1.3; if (this.pt > hold && !tex(this.urls[(this.n + 1) % N]).ok) this.pt = hold;
      U.k.value = clamp((this.pt - hold) / melt) ** 1.3; if (this.pt >= hold + melt) { this.pt = 0; this.n++; U.pa.value = tex(this.urls[this.n % N]); U.pb.value = tex(this.urls[(this.n + 1) % N]); U.k.value = 0; }
    }
    /* standing still: nothing to draw; only the picture changes: only the picture is drawn */
    const calmNow = this.rest && !U.near.value && U.t.value >= 1, B = U.box.value, open = !this.urls || U.open.value >= 1, melts = this.urls && (U.k.value > 0 || this.was !== this.n || !tex(this.urls[this.n % this.urls.length]).ok); this.was = this.n;
    const still = calmNow && open && this.quiet; this.quiet = calmNow && open; this.patch = still && !this.force ? [B.x, B.y, B.z, B.w] : null; return still && !melts ? false : undefined;
  }
  dispose() { this.map.dispose(); this.flow.dispose(); super.dispose(); }
}

/** The page layer: work pictures as bending planes, and the pen line that draws itself while you scroll. */
export class PageLayer {
  constructor(canvas) {
    this.canvas = canvas; this.g = canvas.getContext('2d'); this.scene = new T.Scene(); this.scene.environment = env; this.camera = new T.PerspectiveCamera(40, 1, 10, 6000);
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-300, 600, 700); this.scene.add(sun);
    this.planes = []; this.geo = new T.PlaneGeometry(1, 1, 28, 20); this.vel = 0; this.turn = 0; this.was = false; this.m = new T.Vector2(-9999, -9999);
    addEventListener('pointermove', (e) => { this.m.set(e.clientX, e.clientY); });
    this.fit(); addEventListener('resize', () => this.fit());
  }
  /** On touch screens the canvas is part of the page and taller than the screen: the phone scrolls it together with the text. */
  fit() {
    const w = document.documentElement.clientWidth, see = innerHeight; if (touch && w === this.w && see <= this.see) return;
    const mg = this.mg = touch ? Math.round(see * .3) : 0, h = see + mg * 2; this.see = see; this.top = 0; this.w = w; this.h = h; if (touch) Object.assign(this.canvas.style, { width: w + 'px', height: h + 'px' }); this.canvas.width = Math.round(w * DPR); this.canvas.height = Math.round(h * DPR);
    this.camera.aspect = w / h; this.camera.position.z = h / 2 / Math.tan(20 * Math.PI / 180); this.camera.updateProjectionMatrix(); dirty = true;
  }
  clear() {
    this.planes.forEach((p) => { this.scene.remove(p.mesh); p.mesh.material.dispose(); }); this.planes = []; this.deck = this.dk = this.hot = null;
    if (this.line) { this.scene.remove(this.line); this.line.geometry.dispose(); this.line.material.dispose(); this.line = null; }
    dirty = true;
  }
  add(img, url) {
    const map = touch ? null : tex(url), mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { map: { value: map }, size: { value: new T.Vector2(1, 1) }, vel: { value: 0 }, k: { value: 0 }, cy: { value: 0 }, m: { value: new T.Vector2(.5, .5) }, h: { value: 0 }, o: { value: 0 }, rad: { value: 24 }, ar: { value: 4 / 3 }, par: { value: 0 }, pz: { value: 0 } },
      vertexShader: `uniform float vel,o,k,cy;uniform vec2 size;varying vec2 u;void main(){u=uv;vec3 p=position;float c=sin(uv.x*3.14159);p.y+=c*vel*-.14/size.y*300.*.35;p.x*=1.-(1.-o)*.12;float n=1.-o;p.y-=n*n*.35;vec4 w=modelMatrix*vec4(p,1.);if(k>1e-6){float a=clamp((w.y-cy)*k,-1.57,1.57);w.y=cy+sin(a)/k;w.z+=(cos(a)-1.)/k;}w.z-=n*220.*sin(uv.y*3.14159);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform sampler2D map;uniform vec2 size,m;uniform float h,o,vel,rad,ar,par,pz;varying vec2 u;${ROUND}
        void main(){vec2 q=u;float a=size.x/size.y;vec2 d=(u-m)*vec2(a,1.);float r=length(d);float b=smoothstep(.55,0.,r)*h;
        q-=d/vec2(a,1.)*b*.34;q=(q-.5)*(1.-.05*h-.1*(1.-o)-.08*pz)+.5;q.y-=par*.04*pz; /* parallax: the picture lags a little behind its frame */
        vec2 cv=a>ar?vec2(1.,ar/a):vec2(a/ar,1.);q=(q-.5)*cv+.5;
        float s=(b*.012+abs(vel)*.004);vec2 dir=normalize(d+1e-4)*s;
        vec3 c=vec3(texture2D(map,q+dir).r,texture2D(map,q).g,texture2D(map,q-dir).b);
        float e=rr((u-.5)*size,size*.5,rad);float al=(1.-smoothstep(-.8,.8,e))*smoothstep(0.,.35,o);gl_FragColor=vec4(c,al);}`,
    });
    const mesh = new T.Mesh(this.geo, mat); mesh.frustumCulled = false; mesh.visible = false; this.scene.add(mesh);
    const p = { img, url, cap: img.closest('.tile')?.querySelector('.cp'), mesh, map, u: mat.uniforms, h: 0, o: 0, z: 1 }; this.planes.push(p);
  }
  /** Reads where every picture sits on the page; called after layout changes, not every frame. */
  measure() {
    const y = scrollY;
    for (const p of this.planes) { const r = p.img.getBoundingClientRect(); p.x = r.left; p.y = r.top + y; p.w = r.width; p.hh = r.height; p.u.size.value.set(r.width, r.height); if (p.cap) { p.cap.style.transform = ''; const c = p.cap.getBoundingClientRect(); p.cx = c.left + c.width / 2; p.cy = c.top + y + c.height / 2; } p.u.rad.value = this.w < 821 ? 16 : 24; p.mesh.scale.set(r.width, r.height, 1); }
    if (this.deck) { const r = this.deck.getBoundingClientRect(); this.dk = r.width ? { x: r.left + r.width / 2, y: r.top + y + r.height / 2, w: r.width, h: r.height } : null; }
    if (this.path) this.drawPath(); dirty = true;
  }
  drawPath() {
    if (this.line) { this.scene.remove(this.line); this.line.geometry.dispose(); this.line.material.dispose(); }
    const r = this.path.getBoundingClientRect(), top = r.top + scrollY, W = this.w, H = r.height, m = W < 821;
    const pts = (m ? [[1.15, .015], [.93, .035], [.9, .08], [.96, .13], [.5, .17], [.04, .23], [.3, .29], [1.02, .33], [1.12, .42], [.97, .52], [1.08, .64], [.97, .77], [1.08, .89], [1.3, 1]] : [[1.08, .008], [.86, .02], [.73, .058], [.86, .088], [.97, .058], [.88, .038], [.82, .1], [.95, .16], [.72, .21], [.42, .2], [.3, .25], [.06, .33], [.03, .45], [.4, .52], [.93, .6], [.97, .76], [.5, .86], [-.12, .98]])
      .map(([x, y], i) => new T.Vector3(x * W, -(top + y * H), i % 2 ? -60 : 30));
    const crv = new T.CatmullRomCurve3(pts, false, 'centripetal'); this.line = new T.Mesh(new T.TubeGeometry(crv, 420, m ? 3 : 5, 10), plastic(COL.blue, .3)); this.line.frustumCulled = false; this.scene.add(this.line);
    // A pen path the way a design tool shows it: square points on the line, handles with round ends.
    const S = m ? 15 : 24, box = pill(S, S, S, S * .2), ball = new T.SphereGeometry(S * .42, 20, 14), white = plastic(COL.white, .3), ink = plastic(COL.ink, .35); this.nodes = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const at = i / (pts.length - 1), n = new T.Group(), dir = crv.getTangent(at), L = (m ? 34 : 74); n.position.copy(crv.getPoint(at)); const len = crv.getLengths(420), k = len[Math.round(at * 420)] / len[420];
      const b = new T.Mesh(box, white); n.add(b); if (i % 2) for (const s of [-1, 1]) { const e = new T.Mesh(ball, ink), r = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, L, 6), ink); e.position.copy(dir).multiplyScalar(s * L); r.position.copy(dir).multiplyScalar(s * L / 2); r.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); n.add(e, r); }
      n.userData = { k, s: 0 }; n.scale.setScalar(.001); this.line.add(n); this.nodes.push(n);
    }
    this.span = [top, H]; this.count = this.line.geometry.index.count;
  }
  /** Phones hold only the pictures near the screen in memory. */
  keep(p, t) {
    const near = t < this.see * 2 && t + p.hh > -this.see;
    if (near && !p.map) { p.map = tex(p.url); p.u.map.value = p.map; } else if (!near && p.map && (t > this.see * 4 || t + p.hh < -this.see * 3)) { dropTex(p.url); p.map = null; p.mesh.visible = false; p.img.style.opacity = ''; }
    if (p.map && !p.map.ok && t < this.see && t + p.hh > 0) p.o = 1; /* already on screen as a plain picture: no second entrance */
    return !!p.map;
  }
  /** While the page scrolls, everything in this layer lies on a big drum: it comes up from below, stands flat in the middle and tips away at the top.
      `turn` (0 to 1) says how round the drum is; the names under the pictures are moved with the same sums. */
  onDrum(p, y) {
    const k = p.u.k.value; if (!k) { if (p.cap.style.transform) p.cap.style.transform = ''; return; }
    const cy = p.u.cy.value, w = this.h / 2 - (p.cy - y), a = clamp((w - cy) * k, -1.5, 1.5), f = this.camera.position.z, s = f / (f - (Math.cos(a) - 1) / k), x = p.cx - this.w / 2;
    p.cap.style.transform = `translate(${(x * (s - 1)).toFixed(1)}px,${(w - (cy + Math.sin(a) / k) * s).toFixed(1)}px) scale(${s.toFixed(4)},${(s * Math.cos(a)).toFixed(4)})`;
  }
  /** The four prints above the rows: one pile, a loose spread, then each into its own place; all of it follows the scroll, nothing holds the page. Gives the middle on the screen, the size and the turn. */
  /** From where to where the page runs while the prints are dealt: the whole pile in the window; the first row in the window, all four in their places. 1 Jan 2027 07:09, the user: in one scroll, so that one sees it, and no picture hidden behind another */
  run() {
    const d = this.dk, r = d && this.planes.find((p) => p.dk === 0); if (!r) return null; const H = this.see, a = Math.round(d.y + d.h / 2 - H + 8), b = Math.round(r.y - Math.max(24, Math.min(104, (H - r.hh - 64) / 2))); return b > a + 120 ? [a, b] : null;
  }
  deal(p, y) {
    const d = this.dk, z = this.run(), H = this.see, i = p.dk, low = i > 1, soft = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, cx = p.x + p.w / 2, cy = p.y + p.hh / 2; if (!z) return null;
    const u = clamp((y - z[0]) / (z[1] - z[0])); if (u >= 1) return null;
    const k = clamp(low ? u / .84 : (u - .1) / .9), e = lerp(k, soft(k), .6), ex = e; /* the two of the second row go first and make room */
    const open = soft((H * 1.02 - (d.y - d.h / 2 - y)) / (H * .62)), s0 = Math.min(d.h * .58 / p.hh, d.w * .40 / p.w), far = d.w / 2 - p.w * s0 * .5;
    const x0 = d.x + [-1, .34, -.34, 1][i] * far * open, y0 = d.y + [-.17, -.15, .15, .17][i] * d.h * open, r0 = [-3, 2, 3, -2.5][i] * (.35 + .65 * open) * Math.PI / 180;
    return { x: lerp(x0, cx, ex), y: lerp(y0, cy, e) - y, s: lerp(s0, 1, e), r: r0 * (1 - ex), e };
  }
  update(dt, vel) {
    if (this.dk) { this.hot = null; const y = scrollY; for (const p of this.planes) { if (p.dk === undefined) continue; const q = p.at = this.deal(p, y); const v = p.dk < 2 && this.planes.find((o) => o.dk === p.dk + 2)?.at; p.mesh.renderOrder = 9 - p.dk; if (p.cap) p.cap.style.opacity = q || v ? Math.min(q ? clamp((q.e - .8) / .2) : 1, v ? clamp((v.y - v.s * p.hh / 2 - (p.cy - y) - 14) / 50) : 1) : ''; if (!q) continue; const a = this.m.x - q.x, b = this.m.y - q.y, c = Math.cos(q.r), n = Math.sin(q.r); q.mx = (a * c + b * n) / (p.w * q.s) + .5; q.my = .5 - (b * c - a * n) / (p.hh * q.s); if (!this.hot && q.mx > 0 && q.mx < 1 && q.my > 0 && q.my < 1) this.hot = p; } }
    const real = scrollY, y = touch ? clamp(real - this.mg, 0, Math.max(0, document.getElementById('view').offsetHeight - this.h)) : real, on = []; this.vel = lerp(this.vel, clamp(vel / (touch ? 30 : 60), -1, 1) * (touch ? .9 : .6), 1 - Math.exp(-dt * 9)); if (Math.abs(this.vel) < .001) this.vel = 0;
    const to = .5 * (1 - Math.exp(-Math.max(0, Math.abs(vel) - 2) / (touch ? 18 : 28))); this.turn = lerp(this.turn, to, 1 - Math.exp(-dt * (to > this.turn ? 5 : 3.6))); if (this.turn < .002 && to < .002) this.turn = 0;
    const round = this.turn / (this.see * .6), mid = this.h / 2 - (real - y) - this.see / 2 + this.vel * this.see * .05, far = 80 + this.turn * this.see * .7;
    let busy = dirty || Math.abs(this.vel) > 0 || this.turn > 0 || y !== this.lastY;
    for (const p of this.planes) {
      const q = this.dk && p.at, t = q ? q.y - p.hh / 2 : p.y - y; if (touch && !this.keep(p, p.y - real)) { if (p.cap) p.cap.style.transform = ''; continue; } p.mesh.visible = t < this.h + far && t + p.hh > -far && !!p.map.ok; p.u.k.value = p.cap || p.img.closest('.abt') ? round : round * .5; p.u.cy.value = mid; if (p.hold) { p.mesh.visible = false; p.img.style.opacity = '0'; continue; } /* its picture is still on the way here */ if (p.cap) this.onDrum(p, y); if (!p.mesh.visible) continue; on.push(p);
      const im = p.map.image; p.u.ar.value = im.width / im.height; const mx = q ? q.mx : (this.m.x - p.x) / p.w, my = q ? q.my : 1 - (this.m.y - t) / p.hh, over = !touch && (!q || this.hot === p) && mx > 0 && mx < 1 && my > 0 && my < 1 && !document.body.classList.contains('lock');
      if ((q ? t : p.y - real) < this.see * .92) p.o = Math.min(1, p.o + dt * 1.1); const o = 1 - (1 - p.o) ** 4, h = p.h; p.h = lerp(p.h, over ? 1 : 0, 1 - Math.exp(-dt * 6)); if (p.h < .002) p.h = 0;
      if (over) p.u.m.value.lerp(_m.set(mx, my), 1 - Math.exp(-dt * 9));
      if (over || p.h !== h || p.o < 1) busy = true;
      if (p.z < 1) { p.z = Math.min(1, p.z + dt * .9); busy = true; } p.u.pz.value = p.cap ? 0 /* the rows of work scroll as before, 1 Jan 2027 05:45 */ : p.z * p.z * (3 - 2 * p.z); p.u.par.value = clamp((t + p.hh / 2 - this.see / 2) / ((this.see + p.hh) / 2), -1, 1); p.u.h.value = p.h; p.u.o.value = o; p.u.vel.value = this.vel; p.mesh.position.set((q ? q.x : p.x + p.w / 2) - this.w / 2, this.h / 2 - t - p.hh / 2, 0); if (p.dk !== undefined) { const s = q ? q.s * (1 + .03 * p.h * (1 - q.e)) : 1; p.mesh.scale.set(p.w * s, p.hh * s, 1); p.mesh.rotation.z = q ? -q.r * (1 - p.h * .8) : 0; }
      if (p.img.style.opacity !== '0') p.img.style.opacity = '0';
    }
    let line = false;
    if (this.line) {
      const [top, H] = this.span, k = clamp((y + this.h * .78 - top) / H); line = y + this.h > top && y < top + H + 60; this.line.visible = line;
      this.line.position.set(-this.w / 2, this.h / 2 + y, 0); this.line.geometry.setDrawRange(0, Math.floor(this.count * k / 6) * 6);
      for (const n of this.nodes) { const d = n.userData, to = k > d.k ? 1 : 0; if (Math.abs(to - d.s) > .002) { d.s = lerp(d.s, to, 1 - Math.exp(-dt * 9)); n.scale.setScalar(Math.max(.001, d.s)); n.rotation.z = (1 - d.s) * 2; busy = true; } }
    }
    if ((on.length || line) ? busy : this.was) { if (touch) this.canvas.style.transform = `translateY(${y}px)`; paint(this); }
    this.was = on.length > 0 || line; this.lastY = y; dirty = false;
  }
}
const _m = T && new T.Vector2();


/** The big picture that grows with the scroll and melts from one project to the next. */
export class Reel extends View {
  constructor(canvas, urls, list = null) {
    super(canvas); this.list = list /* { hold, on(i), still }: pictures of a list of names, 1 Jan 2027 */; this.next = null; this.stay = false; this.urls = urls; this.n = 0; this.t = 0; this.camera = new T.OrthographicCamera(-.5, .5, .5, -.5, -1, 1);
    this.mat = new T.ShaderMaterial({ uniforms: { a: { value: tex(urls[0]) }, b: { value: tex(urls[1]) }, k: { value: 0 }, asp: { value: 1 }, z: { value: 0 }, mode: { value: 0 }, q: { value: 0 }, A0: { value: new T.Vector4(0, 0, 1, 1) }, B0: { value: new T.Vector4(0, 0, 1, 1) }, px: { value: new T.Vector2(1, 1) }, rad: { value: 0 } }, transparent: true,
      vertexShader: `uniform float q;uniform vec4 A0,B0;varying vec2 u;void main(){u=uv;float d=uv.x*.62+(1.-uv.y)*.38,D=1.15,e=clamp(q*(1.+D)-D*d,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);vec2 p=mix(A0.xy+(uv-.5)*A0.zw,B0.xy+(uv-.5)*B0.zw,e);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}`,
      fragmentShader: `uniform sampler2D a,b;uniform float k,asp,z,mode,rad;uniform vec2 px;varying vec2 u;${ROUND}float cut(){float e=rr((u-.5)*px,px*.5,rad),w=max(fwidth(e),.01);return rad<.5?1.:1.-smoothstep(-w,w,e);}
        vec2 cover(vec2 q,float s){vec2 c=asp>1.3333?vec2(1.,1.3333/asp):vec2(asp/1.3333,1.);return (q-.5)*c*s+.5;}
        float n(vec2 p){return sin(p.x*7.+sin(p.y*5.+k*3.)*1.4)*.5+sin(p.y*9.-p.x*3.)*.5;}
        void main(){float f=n(u*vec2(asp,1.)*.55);float e=smoothstep(0.,1.,k*1.6-(u.y*.35+f*.12+.1));vec2 d=vec2(f,1.)*.22;
        vec3 A=texture2D(a,cover(u+d*e*.6,1.-z*.06-e*.12)).rgb;vec2 qb=cover(u-d*(1.-e)*.6,1.);float s=.02*(1.-e);vec3 B=vec3(texture2D(b,qb+s).r,texture2D(b,qb).g,texture2D(b,qb-s).b);
        if(mode>.5){float r=length((u-.5)*vec2(asp,1.)),R=length(vec2(asp,1.))*.5+.02;float a1=smoothstep(0.,.62,k)*R*1.02,a2=smoothstep(.3,1.,k)*R*1.02,w=.0025;A=texture2D(a,cover(u,1.-z*.06)).rgb;B=texture2D(b,cover(u,1.18-.18*smoothstep(.3,1.,k))).rgb;vec3 c=mix(A,vec3(.125,.294,1.),1.-smoothstep(a1-w,a1+w,r));c=mix(c,B,k>.3?1.-smoothstep(a2-w,a2+w,r):0.);gl_FragColor=vec4(c,cut());return;}gl_FragColor=vec4(mix(A,B,e),cut());}` });
    this.scene.add(new T.Mesh(new T.PlaneGeometry(1, 1, 48, 36), this.mat)); if (list) { this.n = list.from; this.mat.uniforms.a.value = tex(urls[this.n]); }
  }
  /** Between two rectangles of the canvas (centre x, y, width, height in px): 0 is the first, 1 the second; in between the picture bends. */
  shape(q, a, b, end) {
    const u = this.mat.uniforms, W = this.w || 1, H = this.h || 1, set = (v, r) => v.set(r[0] / W - .5, .5 - r[1] / H, r[2] / W, r[3] / H), e = q * q * (3 - 2 * q);
    set(u.A0.value, a); set(u.B0.value, b); u.q.value = q; u.px.value.set(lerp(a[2], b[2], e), lerp(a[3], b[3], e)); u.asp.value = u.px.value.x / u.px.value.y; u.rad.value = lerp(28, end, e);
    this.open = q === 1; if (!this.open && this.onWall) { this.onWall = false; this.t = 0; this.scene = this.flat; this.camera = this.fc; }
  }
  /** Flat wall of screens, shown for a moment after every third picture. */
  wall() {
    const s = new T.Scene(), g = new T.Group(), geo = new T.PlaneGeometry(4, 3); s.background = new T.Color(0x0e0e0e);
    for (let i = 0; i < 28; i++) {
      const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, uniforms: { map: { value: tex(this.urls[(i * 5) % this.urls.length]) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D map;varying vec2 u;${ROUND}void main(){float e=rr((u-.5)*vec2(4.,3.),vec2(2.,1.5),.16);float w=fwidth(e);gl_FragColor=vec4(texture2D(map,u).rgb,1.-smoothstep(-w,w,e));}` }));
      m.position.set((i % 7 - 3) * 4.25, (Math.floor(i / 7) - 1.5) * 3.25, 0); g.add(m);
    }
    s.add(g); this.ws = s; this.wg = g; this.wc = new T.PerspectiveCamera(38, 1, .1, 60); this.wc.position.z = 11;
  }
  update(dt) {
    if (this.list) return this.turn(dt);
    const u = this.mat.uniforms, hold = 1.05, melt = 1, N = this.urls.length; this.t += dt;
    if (this.onWall) {
      const k = this.t / 2.6; this.wg.position.set(2.6 - k * 5.2, -.5 + k, -k * 1.6); this.wc.aspect = this.w / this.h; this.wc.updateProjectionMatrix();
      if (k >= 1) { this.onWall = false; this.t = 0; this.scene = this.flat; this.camera = this.fc; } return;
    }
    u.z.value = Math.min(1, this.t / (hold + melt));
    if (this.t > hold && !tex(this.urls[(this.n + 1) % N]).ok) this.t = hold;
    u.k.value = clamp((this.t - hold) / melt) ** 1.4; u.mode.value = this.n % 2;
    if (this.t >= hold + melt) {
      this.t = 0; this.n++; u.a.value = tex(this.urls[this.n % N]); u.b.value = tex(this.urls[(this.n + 1) % N]); u.k.value = 0; u.z.value = 0;
      if (this.n % 3 === 0 && this.open) { if (!this.ws) { this.wall(); this.flat = this.scene; this.fc = this.camera; } this.onWall = true; this.scene = this.ws; this.camera = this.wc; }
    }
  }
  /** The picture of name i, now; it stays until `stay` is false again. */
  pick(i) { this.stay = true; this.want = i; }
  turn(dt) {
    const u = this.mat.uniforms, { hold, on, still } = this.list, melt = .9, N = this.urls.length; u.mode.value = 0; this.t += dt;
    if (this.next === null) {
      const to = this.want ?? (this.stay || still || this.t < hold ? this.n : (this.n + 1) % N); this.want = null;
      if (to === this.n) { u.z.value = 0; return; } const m = tex(this.urls[to]); if (!m.ok) { this.want = to; if (!this.stay) this.want = null; return; }
      this.next = to; this.t = 0; u.b.value = m; on(to);
    }
    const k = still ? 1 : clamp(this.t / melt); u.k.value = k ** 1.4;
    if (k >= 1) { this.n = this.next; this.next = null; this.t = 0; u.a.value = u.b.value; u.k.value = 0; }
  }
  dispose() { if (this.ws) { this.wg.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.scene = this.flat; } super.dispose(); }
}

