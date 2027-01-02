/* The 404 page (28 Dec 13:40; before it: the shadow, js/shade.js). A white wall of small keys on springs, as in the last room of js/wall.js, lies before the visitor like a tilting table. Two fours stand out of it, between them the zero is a hollow. The lost page is a blue ball: whoever tilts the table rolls it about, and when it drops into the zero the 404 is complete. A wave runs through the keys, they lay themselves anew and read HOME, with the ball as its O. A click then leads home. White balls roll along; the zero throws them out again.
   Lengths on the table are in heights of a letter: x to the right, z towards the visitor, y out of the wall. */
import { T, View, calm, touch } from './gl.js';
import { sound } from './sound.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, rnd = (i) => { const x = Math.sin(i * 45.233 + 2.7) * 43758.5453; return x - Math.floor(x); };
let KEY = 1 / 30; /* size of a key; larger on phones, where the word is small */ const HIGH = .15, DEEP = -.17, LEAN = .60 /* how far the table lies back */, FACE = '600 100px "Chambal Sans",sans-serif', BALL = .20;
const TITLE = 'This page rolled away.', SAY = [touch ? 'Drag to tilt the wall. Drop the blue ball into the zero.' : 'Move to tilt the wall. Drop the blue ball into the zero.', touch ? 'Found it. Tap the wall to go home.' : 'Found it. Click the wall to go home.'];
export const lostPage = (home, work) => `<section class="fz sh" tabindex="0" aria-label="A game: a wall that tilts, with a blue ball and a hole. The arrow keys tilt the wall. When the ball lies in the hole, Enter leads home."><h1 class="sr">404, page not found</h1>
  <canvas class="sh-c" aria-hidden="true"></canvas><p class="sh-n" aria-hidden="true">404</p>
  <div class="fz-t"><p class="fz-e">Page not found</p><p class="fz-h">${TITLE}</p><p class="fz-e fz-i" role="status">${SAY[0]}</p></div>
  <div class="fz-b">${home}${work}</div></section>`;

const N = 9, KEYS = `uniform sampler2D keys;uniform vec4 grid;/* keys across, keys deep, half width, half depth */uniform vec3 bg,ac;uniform vec2 view;uniform float gap,s;
varying vec3 col;varying float out1;attribute float side;
vec4 key(ivec2 c){return texelFetch(keys,clamp(c,ivec2(0),ivec2(grid.xy)-1),0);}
void main(){int w=int(grid.x);ivec2 c=ivec2(gl_InstanceID%w,gl_InstanceID/w);vec4 k=key(c);float h=k.x;
 vec3 p=vec3(-grid.z+(float(c.x)+.5+position.x*gap)*s,position.y>.5?h:-.45,-grid.w+(float(c.y)+.5+position.z*gap)*s);
 float a=key(c+ivec2(1,0)).x,b=key(c-ivec2(1,0)).x,d=key(c+ivec2(0,1)).x,e=key(c-ivec2(0,1)).x,l2=key(c+ivec2(-2,-2)).x,l4=key(c+ivec2(-4,-4)).x;
 float low=(max(a-h,0.)+max(b-h,0.)*1.4+max(d-h,0.)+max(e-h,0.)*1.4+max(l2-h,0.)*1.2+max(l4-h-.02,0.)*.8)/${HIGH.toFixed(2)},shade=exp(-low*.20)*(1.-k.z),lean=clamp((d-e)*3.+(a-b)*3.,-1.,1.);
 vec3 W=vec3(.985,.988,1.),blue=ac,sky=vec3(.62,.72,1.);vec3 top=mix(mix(sky,W,shade),mix(blue*.55,blue*1.04,clamp(shade*1.25,0.,1.)),k.y);top*=1.+.05*lean;
 top=mix(top,mix(blue,sky,.30),smoothstep(.006,.07,abs(k.w))*.74*(1.-k.y));top=mix(top,blue*.72,smoothstep(-.03,-.15,h)*(1.-k.y)*.9);
 vec3 flank=mix(mix(sky,W,.35),blue*.64,k.y);flank=mix(flank,blue*.6,smoothstep(-.02,-.12,h));if(side>1.5)flank*=.94;if(position.y<.5)flank*=.8;
 col=side<.5?top:flank;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vec2 q=gl_Position.xy/gl_Position.w;out1=max(smoothstep(.80,1.04,abs(q.x)),smoothstep(view.x,view.y,q.y)+smoothstep(-.60,-.98,q.y));}`,
 KEYF = 'uniform vec3 bg;varying vec3 col;varying float out1;void main(){gl_FragColor=vec4(mix(col,bg,clamp(out1,0.,1.)),1.);}',
 BALLV = 'attribute vec4 at;attribute vec2 kind;varying vec3 n,w;varying float k,r;void main(){n=position;w=at.xyz+position*at.w;k=kind.x;r=at.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}',
 BALLF = `uniform sampler2D keys;uniform vec4 grid;uniform vec3 bg,ac,eye;varying vec3 n,w;varying float k,r;
vec3 look(vec3 o,vec3 d){vec3 up=mix(vec3(.72,.80,1.),vec3(1.),smoothstep(-.1,.9,d.y));up=mix(up,vec3(1.),smoothstep(.80,.86,dot(d,normalize(vec3(-.5,.8,-.1)))));if(d.y>-.02)return up;vec2 p=o.xz-d.xz*o.y/d.y;vec4 q=texture2D(keys,(p+grid.zw)/(2.*grid.zw));vec3 c=mix(vec3(.93,.95,1.),ac,max(q.y,smoothstep(-.03,-.12,q.x)));return mix(c,up,smoothstep(1.4,3.,length(p-o.xz)));}
void main(){vec3 N=normalize(n),E=normalize(eye-w),R=reflect(-E,N),L=normalize(vec3(-.5,.8,.25));float f=pow(1.-max(dot(N,E),0.),4.),l=clamp(N.y*.55+dot(N,L)*.45,-1.,1.);
 vec3 c=k>.5?mix(ac*vec3(.12,.28,.52),ac*1.05,smoothstep(-.7,.8,l)):mix(vec3(.40,.52,1.),vec3(.99),smoothstep(-.85,.55,l));c=mix(c,look(w,R),(k>.5?.16:.14)+.62*f);
 float s=max(dot(N,normalize(L+E)),0.);c+=pow(s,380.)*.9+pow(s,36.)*.12;gl_FragColor=vec4(min(c,1.),1.);}`;

export class Roll extends View {
  constructor(host) {
    super(host.querySelector('.sh-c'), 24, 200); this.host = host; host.roll = this; this.$ = (s) => host.querySelector(s); this.dpr = Math.min(devicePixelRatio || 1, 2); host.classList.add('on');
    const css = getComputedStyle(document.documentElement), hex = (n, d) => { const v = css.getPropertyValue(n).trim() || d; return new T.Vector3(...[1, 3, 5].map((i) => parseInt((v.length < 7 ? d : v).slice(i, i + 2), 16) / 255)); };
    const u = this.u = { keys: { value: null }, grid: { value: new T.Vector4() }, bg: { value: hex('--bg', '#ffffff') }, ac: { value: hex('--ac', '#204bff') }, eye: { value: new T.Vector3() }, view: { value: new T.Vector2(.5, .8) }, gap: { value: 1 }, s: { value: KEY } };
    this.table = new T.Group(); this.scene.add(this.table); this.keyMat = new T.ShaderMaterial({ uniforms: u, vertexShader: KEYS, fragmentShader: KEYF, side: T.DoubleSide });
    { const g = new T.InstancedBufferGeometry(), s = new T.SphereGeometry(1, 48, 32); g.index = s.index; g.setAttribute('position', s.attributes.position); this.pos = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.pos.setUsage(T.DynamicDrawUsage); g.setAttribute('at', this.pos); g.setAttribute('kind', new T.InstancedBufferAttribute(Float32Array.from({ length: N * 2 }, (_, i) => +(i === 0)), 2)); g.instanceCount = N; const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: BALLV, fragmentShader: BALLF })); m.frustumCulled = false; this.table.add(m); }
    this.balls = Array.from({ length: N }, (_, i) => ({ i, r: i ? .065 + .06 * rnd(i) : BALL, x: 0, y: 1.2 + .5 * i, z: 0, vx: 0, vy: 0, vz: 0 }));
    this.tx = this.tz = this.ax = this.az = 0; this.still = 9; this.word = 0; this.since = 9; this.from = [0, 0]; this.won = 0; this.held = new Set(); this.wire();
    document.fonts.load(FACE, '404HOME').catch(() => {}).then(() => { if (this.dead) return; this.ready = true; this.fit(); });
  }
  resize() {
    if (!this.ready) return; const W = this.w / 100, H = this.h / 100, tall = this.w < 821 || this.w < this.h, cz = this.cz = H / 2 / Math.tan(12 * Math.PI / 180), k = this.unit = Math.min(W * (tall ? .74 : .60) / 2.65, H * (tall ? .30 : .44)); this.table.scale.setScalar(k); this.tall = tall; this.u.s.value = KEY = this.w < 821 ? 1 / 17 : 1 / 30; this.u.gap.value = 1 - .045 * ease(4.5, 10, k * 100 * KEY); /* where keys are tiny the joints between them would only flicker */
    this.u.view.value.set(tall ? .42 : .40, tall ? .70 : .74); /* above it the words of the page stand on plain white */
    const hw = W / 2 / k * 1.16, hd = H / 2 / k / Math.cos(LEAN) * 1.22, nx = Math.round(hw * 2 / KEY), nz = Math.round(hd * 2 / KEY), n = nx * nz, F = this.F = { nx, nz, n, hw: nx * KEY / 2, hd: nz * KEY / 2, h: new Float32Array(n), w: new Float32Array(n), v: new Float32Array(n), data: new Float32Array(n * 4), b: new Float32Array(n) };
    F.bx = Math.min(F.hw, W / 2 / k * (tall ? .90 : .80)); F.bz = [-H / 2 / k * .62, H / 2 / k * (tall ? .74 : .76)];
    this.tex?.dispose(); this.tex = new T.DataTexture(F.data, nx, nz, T.RGBAFormat, T.FloatType); this.tex.minFilter = this.tex.magFilter = T.NearestFilter; this.u.keys.value = this.tex; this.u.grid.value.set(nx, nz, F.hw, F.hd);
    if (this.mesh) { this.table.remove(this.mesh); this.mesh.geometry.dispose(); } const P = [], S = [], I = [], a = .5, quad = (s, ...q) => { const m = P.length / 3; q.forEach((c) => { P.push(...c); S.push(s); }); I.push(m, m + 1, m + 2, m, m + 2, m + 3); }; quad(0, [-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a]); quad(1, [-a, 0, a], [a, 0, a], [a, 1, a], [-a, 1, a]); quad(1, [a, 0, -a], [-a, 0, -a], [-a, 1, -a], [a, 1, -a]); quad(2, [a, 0, a], [a, 0, -a], [a, 1, -a], [a, 1, a]); quad(2, [-a, 0, -a], [-a, 0, a], [-a, 1, a], [-a, 1, -a]);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('side', new T.Float32BufferAttribute(S, 1)); g.setIndex(I); g.instanceCount = n; this.mesh = new T.Mesh(g, this.keyMat); this.mesh.frustumCulled = false; this.table.add(this.mesh);
    this.signs = [this.lay('4', '4', 1), this.lay('H', 'ME', Math.min(1, F.bx * 2 * .86 / 3.55))]; this.since = 9; const s = this.signs[this.word]; F.h.set(s.h); F.b.set(s.b);
    if (this.done) { const b = this.balls[0]; b.x = s.x; b.z = s.z; b.vx = b.vz = 0; } else this.balls.forEach((b) => this.place(b));
  }
  /** A word on the table with a round O: how high every key stands and how blue it is. */
  lay(a, b, k) {
    const { nx, nz, n, hw, hd } = this.F, Q = KEY > .04 ? 6 : 3, c = document.createElement('canvas'); c.width = nx * Q; c.height = nz * Q; const g = c.getContext('2d', { willReadFrequently: true }), px = Q / KEY, R = .5 * k, gap = .10 * k; g.fillStyle = '#fff'; g.font = FACE; const m = g.measureText('H'), cap = m.actualBoundingBoxAscent, f = k / cap, wa = g.measureText(a), wb = g.measureText(b), la = (wa.actualBoundingBoxRight + wa.actualBoundingBoxLeft) * f, lb = (wb.actualBoundingBoxRight + wb.actualBoundingBoxLeft) * f, all = la + lb + gap * 2 + R * 2, x0 = -all / 2, ox = x0 + la + gap + R, oz = .06;
    const put = (t, x, q) => { g.setTransform(f * px, 0, 0, f * px, (hw + x + q.actualBoundingBoxLeft * f) * px, (hd + oz + k / 2) * px); g.fillText(t, 0, 0); }; put(a, x0, wa); put(b, ox + R + gap, wb); const d = g.getImageData(0, 0, c.width, c.height).data, h = new Float32Array(n), t = new Float32Array(n), r = R * .60;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) s += d[((j * Q + y) * c.width + i * Q + x) * 4 + 3]; const e = j * nx + i, l = ease(.30, .70, s / (255 * Q * Q)), D = Math.hypot((i + .5) * KEY - hw - ox, (j + .5) * KEY - hd - oz), rim = ease(R + .02, R - .02, D) * ease(r - .01, r + .03, D), hole = ease(r + .02, r - .05, D); h[e] = l * HIGH + rim * HIGH * .55 + hole * DEEP * Math.min(1, .55 + .45 * (1 - (D / r) ** 2)); t[e] = Math.max(l, rim); }
    return { h, b: t, x: ox, z: oz, r };
  }
  /** Lets a ball fall onto the table where there is room. */
  place(b) { const F = this.F, side = b.i ? (b.i & 1 ? 1 : -1) : -1; b.x = b.i ? (rnd(b.i + this.balls.length * (this.round || 0)) * .9 + .05) * F.bx * side * .9 : -F.bx * .62; b.z = b.i ? mix(F.bz[0] + .15, F.bz[1] - .15, rnd(b.i + 31)) : F.bz[1] * .82; if (Math.abs(b.z) < .75 && Math.abs(b.x) < 1.4) b.z = b.z < 0 ? F.bz[0] + .15 : F.bz[1] - .2; b.y = b.i ? .8 + .35 * b.i : 1.5; b.vx = b.vz = b.vy = 0; if (calm) b.y = b.r; }
  dispose() { this.dead = true; this.stop?.abort(); this.tex?.dispose(); super.dispose(); }
  wire() {
    this.stop = new AbortController(); const on = (e, n, f) => e.addEventListener(n, f, { signal: this.stop.signal }), h = this.host, c = this.canvas; let down = null; const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
    on(h, 'pointermove', (e) => { const [x, y] = at(e); if (e.pointerType === 'mouse') { this.tx = clamp(x * 1.5, -1, 1); this.tz = clamp(-(y + .05) * 1.6, -1, 1); this.still = 0; this.point = [x, y]; } else if (down) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true; this.tx = clamp((e.clientX - down.x) / 90, -1, 1); this.tz = clamp((e.clientY - down.y) / 90, -1, 1); this.still = 0; } });
    on(h, 'pointerdown', (e) => { if (e.button || e.target.closest('a,button')) return; down = { x: e.clientX, y: e.clientY, moved: false }; if (e.pointerType !== 'mouse') h.setPointerCapture(e.pointerId); });
    on(h, 'pointerup', (e) => { const d = down; down = null; if (e.pointerType !== 'mouse') this.tx = this.tz = 0; if (!d || d.moved) return; if (this.word) this.leave(); else this.push(...at(e)); }); on(h, 'pointercancel', () => { down = null; this.tx = this.tz = 0; });
    const arrows = () => { const k = this.held; this.tx = (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0); this.tz = (k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0); this.still = 0; };
    on(h, 'keydown', (e) => { if (e.target !== h) return; if (e.key.startsWith('Arrow')) { e.preventDefault(); this.held.add(e.key); arrows(); } else if (e.key === 'Enter' && this.word) this.leave(); }); on(h, 'keyup', (e) => { if (this.held.delete(e.key)) arrows(); });
  }
  leave() { const a = this.host.querySelector('.fz-b a[href="#home"]'); sound.click(); a?.click(); }
  /** A knock on the table at a point of the window: a ring runs out, the balls hop. */
  push(x, y) { if (!this.F || calm) return; const p = this.under(x, y); this.strike(p.x, p.z, -3.4, .16); sound.knock(.3, 1.3); for (const b of this.balls) { const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || .01, f = Math.exp(-d * d * 1.3); b.vy += 2.6 * f; b.vx += dx / d * 1.7 * f; b.vz += dz / d * 1.7 * f; } }
  under(x, y) { const o = this.camera.position.clone(), m = (this.inv ||= new T.Matrix4()).copy(this.table.matrixWorld).invert(), d = new T.Vector3(x, y, .5).unproject(this.camera).applyMatrix4(m); o.applyMatrix4(m); d.sub(o); return o.addScaledVector(d, -o.y / d.y); }
  strike(x, z, force, size) { const F = this.F, cx = (x + F.hw) / KEY - .5, cz = (z + F.hd) / KEY - .5, s = size / KEY, n = Math.ceil(s * 2.2); for (let j = Math.max(0, Math.round(cz) - n); j <= Math.min(F.nz - 1, Math.round(cz) + n); j++) for (let i = Math.max(0, Math.round(cx) - n); i <= Math.min(F.nx - 1, Math.round(cx) + n); i++) F.v[j * F.nx + i] += force * Math.exp(-((i - cx) ** 2 + (j - cz) ** 2) / (s * s)); }
  high(x, z) { const F = this.F, i = Math.floor((x + F.hw) / KEY), j = Math.floor((z + F.hd) / KEY); if (i < 0 || j < 0 || i >= F.nx || j >= F.nz) return 0; const e = j * F.nx + i; return F.h[e] + F.w[e] * .5; }
  /** The keys lay themselves anew, from the ball outwards. */
  turn(word) { this.word = word; this.since = 0; const b = this.balls[0]; this.from = [b.x, b.z]; this.$('.fz-i').textContent = SAY[word]; this.canvas.style.cursor = word ? 'pointer' : ''; this.host.querySelectorAll('.fz-b a').forEach((a, i) => a.classList.toggle('lit', !!word && !i)); }
  update(dt, t) {
    if (!this.F || !this.tex) return false; dt = Math.min(dt, .034); const F = this.F, { nx, nz, n, h, w, v, b: hue, data } = F, S = this.signs[this.word], B = this.balls, blue = B[0]; this.still += dt; this.since += dt;
    /* left alone the table sways by itself */
    const idle = this.still > 6 && !calm, gx = idle ? Math.sin(t * .55) * .55 : this.tx, gz = idle ? Math.sin(t * .83 + 1) * .5 : this.tz, q = 1 - Math.exp(-dt * 7); this.ax += (gx - this.ax) * q; this.az += (gz - this.az) * q;
    this.table.rotation.set(Math.PI / 2 - LEAN + (calm ? 0 : this.az * .11), 0, calm ? 0 : -this.ax * .10); this.table.position.set(0, this.tall ? .1 : -.12, 0); this.camera.position.set(0, 0, this.cz); this.camera.lookAt(0, 0, 0); this.camera.updateMatrixWorld(); this.table.updateMatrixWorld(); this.u.eye.value.copy(this.camera.position).applyMatrix4((this.inv ||= new T.Matrix4()).copy(this.table.matrixWorld).invert());
    /* the ball lies in the zero: 404 is complete, a moment later it says HOME; after a while the game starts again */
    if (this.done) { this.won += dt; if (!this.word && this.won > 1.15) { this.turn(1); this.fly = 0; sound.whoosh(true); } if (this.word && this.won > 16) { this.done = false; this.round = (this.round || 0) + 1; this.turn(0); this.place(blue); this.free = 1.6; } }
    this.free = Math.max(0, (this.free || 0) - dt);
    for (let s = 0; s < 3; s++) this.step(dt / 3, S);
    /* springs of the keys */
    const steps = calm ? 0 : Math.max(1, Math.ceil(dt / .0085)), d = steps ? dt / steps : 0, C = 2300 * (1 / 30 / KEY) ** 2, K = 60, D = Math.exp(-d * 2.7); for (let s = 0; s < steps; s++) { for (let j = 0; j < nz; j++) { const a = j * nx; for (let i = 0; i < nx; i++) { const e = a + i, c = w[e]; v[e] = (v[e] + (((i ? w[e - 1] : c) + (i < nx - 1 ? w[e + 1] : c) + (j ? w[e - nx] : c) + (j < nz - 1 ? w[e + nx] : c) - 4 * c) * C - K * c) * d) * D; } } for (let e = 0; e < n; e++) { const c = w[e] + v[e] * d; w[e] = c > .3 ? .3 : c < -.2 ? -.2 : c; } }
    /* the blue ball presses the figures down like keys on a piano and rolls straight over them; behind it they come up again */
    const press = !this.word && !this.done && !calm, sink = 1 - Math.exp(-dt * 30), p0 = blue.r * 1.55, p1 = blue.r * 2.5, bx = blue.x + F.hw, bz = blue.z + F.hd;
    const reach = calm ? 99 : this.since * 3.4 - .1, rate = calm ? 1 : 1 - Math.exp(-dt * 9), all = this.since > 4; for (let j = 0, e = 0; j < nz; j++) for (let i = 0; i < nx; i++, e++) { if (all || Math.hypot((i + .5) * KEY - F.hw - this.from[0], (j + .5) * KEY - F.hd - this.from[1]) < reach) { let to = S.h[e], k = rate; if (press && to > 0) { const x = (i + .5) * KEY - bx, z = (j + .5) * KEY - bz; if (x < p1 && x > -p1 && z < p1 && z > -p1) { const g = ease(p0, p1, Math.hypot(x, z)); to *= g; if (to < h[e]) k = sink; } } h[e] += (to - h[e]) * k; hue[e] += (S.b[e] - hue[e]) * rate; } const o = e * 4; data[o] = h[e] + w[e]; data[o + 1] = hue[e]; data[o + 2] = 0; data[o + 3] = w[e]; }
    for (const b of B) { const y0 = b.y - b.r - this.high(b.x, b.z), s = b.r * (.85 + Math.max(0, y0) * .8), f = .62 / (1 + Math.max(0, y0) * 3), cx = (b.x + b.r * .35 + F.hw) / KEY - .5, cz = (b.z + b.r * .45 + F.hd) / KEY - .5, m = Math.ceil(s * 2.2 / KEY); for (let j = Math.max(0, Math.round(cz) - m); j <= Math.min(nz - 1, Math.round(cz) + m); j++) for (let i = Math.max(0, Math.round(cx) - m); i <= Math.min(nx - 1, Math.round(cx) + m); i++) { const g = Math.exp(-((i - cx) ** 2 + (j - cz) ** 2) * KEY * KEY / (s * s)) * f, o = (j * nx + i) * 4 + 2; data[o] = 1 - (1 - data[o]) * (1 - g); } }
    this.tex.needsUpdate = true; B.forEach((b, i) => this.pos.setXYZW(i, b.x, b.y, b.z, b.r)); this.pos.needsUpdate = true;
  }
  step(d, S) {
    const F = this.F, B = this.balls, G = 9; if (calm) return; for (const b of B) {
      if (!b.i && this.done && this.word && this.fly !== undefined) { /* it hops over into the O of HOME */ this.fly += d; const k = clamp(this.fly / .75), e = k * k * (3 - 2 * k); b.x = mix(this.signs[0].x, S.x, e); b.z = mix(this.signs[0].z, S.z, e); b.y = this.high(b.x, b.z) + b.r + Math.sin(k * Math.PI) * .75; if (k >= 1 && this.fly - d < .75) { this.strike(b.x, b.z, -4.5, .2); sound.ting(.7, 1); } if (k >= 1) { b.y = this.high(b.x, b.z) + b.r; } b.vx = b.vy = b.vz = 0; continue; }
      b.vx += this.ax * 3.4 * d; b.vz += this.az * 3.4 * d; b.vy -= G * d; const low = b.y - b.r, ground = this.high(b.x, b.z), on = low < ground + .02;
      if (on) { const k = Math.exp(-d * (b.i ? .55 : .75)); b.vx *= k; b.vz *= k; }
      /* what stands higher than it can climb turns it back */
      let nx = 0, nz = 0; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a), up = this.high(b.x + c * b.r * .82, b.z + s * b.r * .82) - low; if (up > .055 + b.r * .22) { nx -= c; nz -= s; } }
      const l = Math.hypot(nx, nz); if (l > .2) { nx /= l; nz /= l; const q = b.vx * nx + b.vz * nz; if (q < 0) { const e = b.i ? 1.62 : 1.5; b.vx -= q * e * nx; b.vz -= q * e * nz; if (q < -.35) { this.strike(b.x - nx * b.r, b.z - nz * b.r, clamp(-q, 0, 2.5) * (1 + b.r * 6), .08 + b.r * .4); this.tick(-q, b); } } b.x += nx * d * .5; b.z += nz * d * .5; }
      /* the zero: it draws the blue ball in and throws the white ones out */
      { const s = this.signs[0], dx = s.x - b.x, dz = s.z - b.z, D = Math.hypot(dx, dz) || .001; if (!this.word && b.i && D < s.r * .8 && on && this.since > 1) { b.vy = 3 + rnd(b.i) * 1; b.vx = -dx / D * .9 + (rnd(b.i + F.n + Math.round(b.x * 99)) - .5) * 2; b.vz = 1.1; this.strike(s.x, s.z, 2.4, .12); sound.knock(.12, 2.2); }
        if (!b.i && !this.word && !this.done && !this.free) { if (D < s.r * 2.1) { const f = 5.5 * (1 - D / (s.r * 2.1)); b.vx += dx / D * f * d; b.vz += dz / D * f * d; } if (D < s.r * .55 && on && ground < -.04) { this.done = true; this.won = 0; this.fly = undefined; this.strike(s.x, s.z, -7, .24); for (const o of B) if (o.i) { o.vy += 1.6 + rnd(o.i); } sound.knock(.5, .8); sound.ting(.8, 0); this.$('.fz-i').textContent = 'Found it.'; } }
        if (!b.i && this.done) { b.vx += dx * 60 * d; b.vz += dz * 60 * d; const k = Math.exp(-d * 9); b.vx *= k; b.vz *= k; } }
      b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d;
      { const g = this.high(b.x, b.z) + b.r; if (b.y < g) { if (b.vy < -.9) { this.strike(b.x, b.z, b.vy * (.5 + b.r * 5), .06 + b.r * .5); this.tick(-b.vy * .5, b); } b.y = g; if (b.vy < 0) b.vy = b.vy < -.5 ? -b.vy * .42 : 0; } }
      const X = F.bx - b.r; if (Math.abs(b.x) > X) { b.x = Math.sign(b.x) * X; if (b.x * b.vx > 0) { this.tick(Math.abs(b.vx), b); b.vx *= -.6; } } if (b.z < F.bz[0] + b.r) { b.z = F.bz[0] + b.r; if (b.vz < 0) b.vz *= -.6; } if (b.z > F.bz[1] - b.r) { b.z = F.bz[1] - b.r; if (b.vz > 0) b.vz *= -.6; }
    }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, r = a.r + b.r, q = dx * dx + dy * dy + dz * dz; if (q >= r * r || q < 1e-7) continue; const e = Math.sqrt(q), x = dx / e, y = dy / e, z = dz / e, ma = i || !this.done ? a.r ** 3 : 99, mb = b.r ** 3, wa = mb / (ma + mb), wb = 1 - wa, o = r - e; a.x -= x * o * wa; a.z -= z * o * wa; b.x += x * o * wb; b.y += Math.max(0, y) * o * wb; b.z += z * o * wb; const f = -Math.min(0, (b.vx - a.vx) * x + (b.vy - a.vy) * y + (b.vz - a.vz) * z) * 1.8; a.vx -= x * f * wa; a.vz -= z * f * wa; b.vx += x * f * wb; b.vy += y * f * wb; b.vz += z * f * wb; if (f > 1) this.tick(f * .4, b); }
  }
  tick(v, b) { const t = performance.now(); if (v < .4 || t < (this.quiet || 0)) return; this.quiet = t + 70; sound.knock(clamp(v * .07, .02, .16), 2.6 - b.r * 6); }
}
