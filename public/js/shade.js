/* The 404 page. There is nothing here but a shadow; the heap of crumbs that throws it is not shown. The heap is laid out so that a lamp straight in front
   writes 404 on the wall, a lamp from the left writes HOME and one from the right WORK: one heap, three true shadows. The visitor moves the lamp, and the shadow is the way out.
   How: a crumb at x, z throws its shadow to x + k z, where k is the slant of the light. For every row of the letters crumbs are looked for that fall
   on a letter for all three slants at once, until every place in every word is covered (`heap`). Nothing is faked: the same crumbs are drawn and thrown on the wall. */
import { T, View, calm, touch } from './gl.js';
import ROWSET, { WIDE, ROWS } from './heap.js';
import { sound } from './sound.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
/* all lengths in heights of a letter: D heap to wall, M how steeply the light rises, SIDE how far it slants to the left or right, ROWS rows of crumbs in a letter */
const D = 3.1, M = .50, SIDE = .75, AT = [0, 1, -1];
const TITLE = 'Nothing here but a shadow.', SAY = ['Move left or right. The shadow knows the way.', 'The shadow says home. Click it.', 'The shadow says work. Click it.'];
export const lostPage = (home, work) => `<section class="fz sh" tabindex="0" aria-label="A shadow on a wall and a light. Left and right arrow keys move the light, Enter follows the word in the shadow."><h1 class="sr">404, page not found</h1>
  <canvas class="sh-c" aria-hidden="true"></canvas><p class="sh-n" aria-hidden="true">404</p>
  <div class="fz-t"><p class="fz-e">Page not found</p><p class="fz-h">${TITLE}</p><p class="fz-e fz-i" role="status">${touch ? SAY[0].replace('Move', 'Drag') : SAY[0]}</p></div>
  <div class="fz-b">${home}${work}</div></section>`;

/** The heap: [x, y, z] of every crumb. */
const heap = () => ({ wide: WIDE, list: ROWSET.flatMap((s, r) => s.match(/.{4}/g).map((v) => { const p = parseInt(v.slice(0, 2), 16) - 127.5, q = parseInt(v.slice(2), 16) - 127.5, z = (p - q) / 2 / ROWS / SIDE; return [(p + q) / 2 / ROWS, .5 - (r + .5) / ROWS - M * z, z]; })) });

const WALL = 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}';
/* the shadow is made of grains: where it is sure it stands full and crisp, with a little dust at its foot; where the light is slanted wrongly it falls apart into dust */
const PAINT = `uniform sampler2D m;uniform vec2 px,lamp;uniform vec3 bg,ac;uniform float blur,crisp,asp,foot,tall;varying vec2 q;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*77.7);}
void main(){float s=0.,w=0.;for(int i=0;i<28;i++){float f=float(i)+.5,r=sqrt(f/28.),a=f*2.39996;float g=1.-r*.55;s+=texture2D(m,q+vec2(cos(a),sin(a))*r*blur*px).r*g;w+=g;}
s/=w;vec2 c=floor(q/px),e=floor(c/3.);float n=h(c)*.74+h(e+7.)*.26,full=smoothstep(.34,.58,s),y=(q.y-foot)/tall;
float loose=step(n+.02,s*.82),sure=full*mix(step(n,.24+smoothstep(-.05,.85,y)*1.05),1.,smoothstep(.62,.95,y));s=mix(loose,sure,crisp);
vec2 d=(q-lamp)*vec2(asp,1.);float far=smoothstep(.15,1.25,length(d));vec3 g=mix(bg,bg*vec3(.94,.947,.965),far);gl_FragColor=vec4(mix(g,ac,s),1.);}`;
const THROW = `uniform float k,wall,rise;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);float d=p.z-wall;gl_Position=projectionMatrix*viewMatrix*vec4(p.x+k*d,p.y+rise*d,wall,1.);}`;

export class Shade extends View {
  constructor(host) {
    super(host.querySelector('.sh-c'), 24, 200); this.host = host; host.shade = this; this.$ = (s) => host.querySelector(s); this.dpr = Math.min(devicePixelRatio || 1, 2); host.classList.add('on');
    const css = getComputedStyle(document.documentElement), hex = (n, d) => { const v = css.getPropertyValue(n).trim() || d; return new T.Vector3(...[1, 3, 5].map((i) => parseInt((v.length < 7 ? d : v).slice(i, i + 2), 16) / 255)); }, ac = hex('--ac', '#204bff'), ink = hex('--ink', '#0e0e0e'), bg = hex('--bg', '#ffffff'), col = (v) => new T.Color().setRGB(v.x, v.y, v.z, T.SRGBColorSpace);
    this.mask = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.wall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: WALL, fragmentShader: PAINT, depthTest: false, depthWrite: false, uniforms: { m: { value: this.mask.texture }, px: { value: new T.Vector2() }, lamp: { value: new T.Vector2(.5, .5) }, bg: { value: bg }, ac: { value: ac }, blur: { value: 4 }, crisp: { value: 1 }, asp: { value: 1 }, foot: { value: 0 }, tall: { value: 1 } } })); this.wall.frustumCulled = false; this.wall.renderOrder = -9; this.scene.add(this.wall);
    this.key = new T.DirectionalLight(0xffffff, 3.2); this.scene.add(this.key, this.key.target);
    this.bulb = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshBasicMaterial({ color: 0xffffff })); this.halo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ac: { value: ac } }, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 ac;varying vec2 q;void main(){float r=length(q),a=pow(max(0.,1.-r),2.2);gl_FragColor=vec4(ac,a*.95);}' })); this.bulb.visible = this.halo.visible = false; /* 28 Dec 05:50, user: the lamp is not to be seen, only the word */ this.scene.add(this.halo, this.bulb);
    this.k = .55; this.to = 0; this.vk = 0; this.puff = 1; this.pv = 0; this.locked = -1; this.still = 0; this.mx = this.my = 0; this.auto = 1.1; this.colours = [col(ink), col(ac), col(ac).lerp(new T.Color(1, 1, 1), .55)];
    this.build(); this.fit(); this.wire();
  }
  build() {
    const { list, wide } = heap(), n = list.length, geo = new T.IcosahedronGeometry(1, 0), mat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .34, metalness: 0, clearcoat: 1, clearcoatRoughness: .2, envMapIntensity: .5, flatShading: true }); this.wide = wide; this.list = list; this.box = new T.Group(); this.scene.add(this.box);
    const c = this.crumbs = new T.InstancedMesh(geo, mat, n); c.frustumCulled = false; c.visible = false; /* 28 Dec 05:45, user: only the shadow is to be seen, the crumbs that throw it stay out of sight */ this.box.add(c); this.thrown = new T.InstancedMesh(geo, new T.ShaderMaterial({ vertexShader: THROW, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, wall: { value: 0 }, rise: { value: M } } }), n); this.thrown.frustumCulled = false; this.dark = new T.Scene(); this.dark.add(this.thrown); this.thrown.matrixAutoUpdate = false;
    const e = new T.Euler(), o = new T.Object3D(); this.base = list.map(([x, y, z], i) => { const R = Math.random, s = (.66 + .20 * R()) / ROWS; o.position.set(x, y, z); o.quaternion.setFromEuler(e.set(R() * 6, R() * 6, R() * 6)); o.scale.set(s, s * (.9 + R() * .2), s); o.updateMatrix(); c.setMatrixAt(i, o.matrix); this.thrown.setMatrixAt(i, o.matrix); const h = R(); c.setColorAt(i, this.colours[h < .80 ? 1 : h < .90 ? 2 : 0]); const l = Math.hypot(x, y, z) || 1, f = .7 + R() * 2.2; return [x, y, z, x / l * f + (R() - .5) * 1.4, y / l * f + (R() - .5) * 1.4, z / l * f * .8 + (R() - .5) * 1.4, R() * 6.28, .5 + R() * .8]; });
  }
  resize() {
    const W = this.W = this.w / 100, H = this.H = this.h / 100, tall = this.w < 821 || this.w < this.h, cam = H / 2 / Math.tan(12 * Math.PI / 180); this.cz = cam; if (!this.crumbs) return;
    /* a letter's height `u`: the longest word takes its share of the width on the wall, and wall word, heap and lamp fit one above the other */
    let u = 1; for (let i = 0; i < 6; i++) { const f = (cam + D * u) / cam; u = Math.min(W * (tall ? .76 : .62) * f / this.wide, H * (tall ? .26 : .30) * f); } this.u = u; const f = (cam + D * u) / cam; this.top = H * (tall ? .01 : -.01) * f; /* where the word stands on the wall */ this.box.scale.setScalar(u); this.by = this.top - M * D * u; const d = this.dpr; this.mask.setSize(Math.round(this.w * d), Math.round(this.h * d)); this.wall.material.uniforms.px.value.set(1 / this.w, 1 / this.h); this.wall.material.uniforms.asp.value = W / H; this.bulb.scale.setScalar(clamp(u * .085, .09, .17)); this.halo.scale.setScalar(clamp(u * .9, .8, 1.7));
  }
  dispose() { this.dead = true; this.stop?.abort(); this.mask.dispose(); this.thrown?.geometry.dispose(); this.thrown?.material.dispose(); super.dispose(); }
  wire() {
    this.stop = new AbortController(); const on = (e, n, f) => e.addEventListener(n, f, { signal: this.stop.signal }), h = this.host, c = this.canvas; let down = null;
    const x = (e) => { const r = c.getBoundingClientRect(); return (e.clientX - r.left - r.width / 2) / 100; }, y = (e) => { const r = c.getBoundingClientRect(); return (r.top + r.height / 2 - e.clientY) / 100; };
    const aim = (px) => { this.still = 0; this.auto = 0; let k = clamp(-px / this.reach(), -1, 1); const i = AT.findIndex((a) => Math.abs(a - k) < .17); this.want = i; this.to = i < 0 ? k : AT[i]; };
    on(h, 'pointermove', (e) => { this.mx = x(e) / this.W * 2; this.my = y(e) / this.H * 2; if (e.pointerType === 'mouse' || down) { if (down && Math.abs(e.clientX - down.x) > 5) down.moved = true; if (e.pointerType === 'mouse' || down.moved) aim(x(e)); } });
    on(h, 'pointerdown', (e) => { if (e.button || e.target.closest('a,button')) return; down = { x: e.clientX, moved: false }; if (e.pointerType !== 'mouse') h.setPointerCapture(e.pointerId); });
    on(h, 'pointerup', (e) => { const d = down; down = null; if (!d || (d.moved && e.pointerType !== 'mouse')) return; const word = this.locked > 0 && y(e) > this.word[1] - this.u * .62 * this.cz / (this.cz + D * this.u); if (this.locked > 0 && (e.pointerType === 'mouse' || word)) this.leave(); else if (e.pointerType !== 'mouse' && y(e) < this.word[1] - this.u * .62 * this.cz / (this.cz + D * this.u)) aim(x(e)); else this.blow(); }); on(h, 'pointercancel', () => { down = null; });
    on(h, 'keydown', (e) => { if (e.target !== h) return; const s = [1, 0, 2]; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const i = clamp(s.indexOf(AT.reduce((b, a, j) => (Math.abs(a - this.to) < Math.abs(AT[b] - this.to) ? j : b), 0)) + (e.key === 'ArrowLeft' ? -1 : 1), 0, 2); this.to = AT[s[i]]; this.auto = 0; this.still = 0; } else if (e.key === 'Enter') { if (this.locked > 0) this.leave(); else this.blow(); } });
  }
  /** How far to the side the lamp stands at full slant. */
  reach() { return this.W * (this.w < 821 ? .38 : .36); }
  /** A breath of air: the crumbs fly apart and find their places again. */
  blow() { if (calm) return; this.pv = 5.2; this.still = 0; sound.whoosh(false); }
  leave() { const a = this.host.querySelector(`.fz-b a[href="#${this.locked === 1 ? 'home' : 'work'}"]`); sound.click(); a?.click(); }
  update(dt, t) {
    if (!this.crumbs || !this.u) return false; dt = Math.min(dt, .04); const u = this.u, U = this.wall.material.uniforms;
    /* the lamp hangs on a soft spring; left alone it wanders from word to word */
    this.still += dt; if (!calm && this.still > 7) { this.auto -= dt; if (this.auto <= 0) { this.auto = 4.6; this.turn = ((this.turn ?? 0) + 1) % 4; this.to = [0, 1, 0, -1][this.turn]; } }
    if (this.puff > .5 && this.pv <= 0) this.to = 0; const slow = this.still > 7; if (calm) { this.k = this.to; this.vk = 0; } else { const S = slow ? 5 : 46, F = slow ? 4.6 : 12.5; for (let i = 0; i < 2; i++) { this.vk += ((this.to - this.k) * S - this.vk * F) * dt / 2; this.k += this.vk * dt / 2; } } const k = this.k;
    const kk = k * SIDE;
    for (let i = 0; i < 2; i++) { this.pv += (-this.puff * 13 - this.pv * 5.4) * dt / 2; this.puff += this.pv * dt / 2; } if (calm || (Math.abs(this.puff) < 4e-4 && Math.abs(this.pv) < 4e-3)) this.puff = this.pv = 0;
    /* which word does the wall show? */
    let near = 0; AT.forEach((a, i) => { if (Math.abs(a - k) < Math.abs(AT[near] - k)) near = i; }); const off = Math.abs(AT[near] - k), sure = soft(.10, .012, off) * soft(.05, .004, Math.abs(this.puff)), now = off < .05 && Math.abs(this.puff) < .03 ? near : off < .10 && this.locked === near ? near : -1;
    if (now !== this.locked) { this.locked = now; if (now >= 0) { sound.ting(.6, now); const s = SAY[now]; this.$('.fz-i').textContent = touch ? s.replace('Move', 'Drag').replace('Click', 'Tap') : s; } this.canvas.style.cursor = now > 0 ? 'pointer' : ''; this.host.querySelectorAll('.fz-b a').forEach((a, i) => a.classList.toggle('lit', now === i + 1)); }
    U.crisp.value = sure; U.blur.value = mix(clamp(u * 6, 5, 13), clamp(u * 3.4, 1.8, 12), sure); { const s = this.cz / (this.cz + D * u) / this.H; U.tall.value = u * s; U.foot.value = .5 + this.top * s - u * s / 2; }
    /* heap, light, lamp */
    const gx = -kk * D * u * (this.W < this.H ? .93 : .80), gy = this.by, b = this.box, wz = -D * u; b.position.set(gx, gy, 0); this.word = [gx + kk * D * u, this.top * this.cz / (this.cz + D * u)];
    { const S = this.thrown.instanceMatrix.array, p = this.puff; if (p || this.moved) this.base.forEach((o, i) => { const j = i * 16, x = o[0] + o[3] * p, y = o[1] + o[4] * p, z = Math.max(o[2] + o[5] * p, -D + .1); S[j + 12] = x; S[j + 13] = y; S[j + 14] = z; }); if (p || this.moved) this.thrown.instanceMatrix.needsUpdate = true; this.moved = !!p; }
    b.updateMatrixWorld(); this.thrown.matrix.copy(b.matrixWorld); this.thrown.matrixWorldNeedsUpdate = true; { const q = this.thrown.material.uniforms; q.k.value = kk; q.wall.value = wz; q.rise.value = M; }
    this.bulb.position.set(-k * this.reach(), -this.H * (this.w < 821 ? .19 : .27), 0); this.halo.position.copy(this.bulb.position); this.halo.position.z -= .01; this.key.position.set(gx - kk * 9, gy - M * 9 + 2, 9); this.key.target.position.set(gx, gy, 0);
    U.lamp.value.set(.5 + (gx + kk * D * u) / this.W * .8, .5 + this.word[1] / this.H - .06);
    /* the eye moves a little, so that the heap has depth */
    const q = 1 - Math.exp(-dt * 3); this.ex = (this.ex || 0) + (this.mx * .5 - (this.ex || 0)) * q; this.ey = (this.ey || 0) + (this.my * .25 - (this.ey || 0)) * q; this.camera.position.set(calm ? 0 : this.ex, calm ? 0 : this.ey, this.cz); this.camera.lookAt(0, 0, wz * .5); this.camera.updateMatrixWorld();
  }
  /** First the shadow alone, then wall and heap with it. */
  draw(R, w, h) {
    if (!this.dark) return; const c = R.getClearColor(new T.Color()), a = R.getClearAlpha(); R.setRenderTarget(this.mask); R.setClearColor(0, 1); R.clear(); R.render(this.dark, this.camera); R.setRenderTarget(null); R.setClearColor(c, a); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.render(this.scene, this.camera);
  }
}
