/* A quiet shard of clear ice that keeps the visitor company from the top of a page to its end. It has no colour of its own: what you see is the page behind it, bent.
   It drifts to where the page is empty, and can be pushed, grabbed, thrown and tapped.
   Left alone it turns clear like ice until it cannot be seen, and is seen again when somebody moves; no ripples, no glow, no tricks.
   It vanishes when the immersive section takes the screen and comes back by magic after it. In the footer the ice itself takes the shape of an arrow that points up: the way back to the top.
   The shape is baked once; every pixel then follows a ray through the ice onto a picture of the page (pane.js); red, green and blue leave it a little apart. */
import { words } from './near.js';
import { T, View, calm, touch, gfx } from './gl.js';
import { Pane } from './pane.js';
import { sound } from './sound.js';
import D, { hexNum } from './live.js';
import { stage } from './stage.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Smooth chance: the same place on the page always gives the same value. */
const noise = (x, seed) => { const i = Math.floor(x), f = x - i; return mix(rnd(i + seed * 57), rnd(i + 1 + seed * 57), f * f * (3 - 2 * f)); };

/* the shard: a long crystal, six uneven sides and slanted ends */
export const planes = [...[.50, .60, .47, .56, .52, .62].map((d, i) => { const a = i * Math.PI / 3 + (rnd(i) - .5) * .5, y = (rnd(i + 20) - .5) * .34; return [Math.cos(a), y, Math.sin(a), d]; }),
  [.55, 1, .15, .98], [-.75, .8, .3, .86], [.1, .75, -.8, .90], [-.35, -1, .5, .96], [.8, -.75, .1, .88], [-.3, -.7, -.8, .86]].map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return new T.Vector4(x / l, y / l, z / l, d); }), CUTS = planes.length;
/* the arrow of the footer: one arm of it, a hewn bar that starts at the elbow; the other arm is its mirror image. All cuts look away from the elbow, so the same map of distances can hold it */
const ARM = [.743, -.669], tip = [.669, .743], ARROW = [[0, 1, 0, .275], [.05, -1, .04, .255], [1, .16, .05, 1.10], [.05, .03, 1, .235], [.04, -.05, -1, .225], [.03, 1, .9, .322], [0, 1, -1, .305], [.04, -1, 1, .305], [0, -1, -.9, .290], [1, .1, 1, .885], [1, 0, -1.1, .90], [1, -.9, .1, .90]].map(([u, v, z, d]) => { const x = u * ARM[0] + v * tip[0], y = u * ARM[1] + v * tip[1], l = Math.hypot(x, y, z); return new T.Vector4(x / l, y / l, z / l, d); });
const PASS = clamp(innerHeight / 455, 1.5, 2); // how big it is while it crosses the name
export const SPAN = 1.7; // how much of the page around the stone is drawn, in stone sizes

/* the shape is worked out at the start, into a small map: for every direction from the middle how far out the ice reaches and how its surface lies there.
   After that a frame only turns a net of triangles and looks things up, instead of feeling its way to the ice in every pixel. */
const OCT = `vec2 oct(vec3 d) { d /= abs(d.x) + abs(d.y) + abs(d.z); vec2 o = d.y >= 0. ? d.xz : (1. - abs(d.zx)) * vec2(d.x < 0. ? -1. : 1., d.z < 0. ? -1. : 1.); return o * .5 + .5; }
vec3 dir(vec2 u) { u = u * 2. - 1.; vec3 d = vec3(u.x, 1. - abs(u.x) - abs(u.y), u.y); if (d.y < 0.) d.xz = (1. - abs(d.zx)) * vec2(d.x < 0. ? -1. : 1., d.z < 0. ? -1. : 1.); return normalize(d); }
`, NOISE = `float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float grain(vec3 x) { vec3 i = floor(x), f = fract(x); f *= f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1., 0., 0.)), f.x), mix(hash(i + vec3(0., 1., 0.)), hash(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash(i + vec3(0., 0., 1.)), hash(i + vec3(1., 0., 1.)), f.x), mix(hash(i + vec3(0., 1., 1.)), hash(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
`, SIZE = 1024, NET = 150;
/* 28 Dec 23:00, much lighter: the way out starts at the flat faces (worked out, not felt for), one run gives both maps, and the map is drawn in stripes, a few in every frame. The arrow is made later, when the page has come to rest. */
const bake = (bow) => {
  const o = new T.WebGLRenderTarget(SIZE, SIZE, { count: 2, type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), s = new T.Scene(), m = new T.ShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, blending: T.NoBlending, uniforms: { cut: { value: bow ? ARROW : planes } }, vertexShader: 'out vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `in vec2 u; layout(location = 0) out vec4 skin; layout(location = 1) out vec4 core; uniform vec4 cut[${CUTS}]; const float bow = ${bow ? '1.' : '0.'}; ${OCT}${NOISE}
/* flat faces that meet in narrow edges; big calm waves are all the faces have */
float stone(vec3 p) { if (bow > .5) p.x = abs(p.x); float d = -9.; for (int i = 0; i < ${CUTS}; i++) { float a = dot(p, cut[i].xyz) - cut[i].w, h = max(.045 - abs(d - a), 0.) / .045; d = max(d, a) + h * h * .01125; } return d + .007 * sin(p.x * 5. + p.y * 2.) * sin(p.y * 4. - p.z * 3.); }
/* how close a place is to the edge between two faces */
float rim(vec3 p) { if (bow > .5) p.x = abs(p.x); float a = -9., b = -9.; for (int i = 0; i < ${CUTS}; i++) { float d = dot(p, cut[i].xyz) - cut[i].w; if (d > a) { b = a; a = d; } else b = max(b, d); } return exp(-(a - b) * 16.); }
/* where the ice broke instead of melting: the two ends, in patches with ragged borders */
float raw(vec3 p) { return smoothstep(.60, .74, (bow > .5 ? dot(vec2(abs(p.x), p.y), vec2(.743, -.669)) * .72 : abs(p.y) * .86) + .42 * (grain(p * 2.7 + 3.) - .5) + .12 * (grain(p * 9.) - .5)); }
/* chips along the edges, shells and steps in the broken places */
float map(vec3 p) { float e = rim(p), a = raw(p), g = grain(p * 9. + 5.), h = grain(p * vec3(21., 13., 21.)); vec3 q = p + .10 * vec3(grain(p * 5.), grain(p * 5. + 9.), grain(p * 5. + 17.)); float shell = abs(fract(q.y * 4.5 + q.x * 1.7 - q.z * 1.1) - .5); return stone(p) + e * e * .058 * smoothstep(.45, .85, grain(p * 5.3 + 5.) * .7 + g * .45) + e * .008 * h + a * (.030 * shell + .016 * h + .005 * grain(p * 47.)); }
float calm(vec3 p) { return stone(p) + raw(p) * .022 * grain(p * 8.); }
vec3 corner(int i) { return i == 0 ? vec3(1., -1., -1.) : i == 1 ? vec3(-1., -1., 1.) : i == 2 ? vec3(-1., 1., -1.) : vec3(1.); }
void main() { vec3 d = dir(u), f = d; if (bow > .5) f.x = abs(f.x); float s = 1.7; for (int i = 0; i < ${CUTS}; i++) { float a = dot(f, cut[i].xyz); if (a > .001) s = min(s, cut[i].w / a); } s += .03;
  vec3 n = vec3(0.), c = vec3(0.); for (int i = 0; i < 26; i++) { vec3 e = corner(i - 22), p = d * s; if (i > 21) p += e * .0028; float v = map(p); if (i < 22) s -= v * .7; else n += e * v; }
  for (int i = 0; i < 4; i++) { vec3 e = corner(i); c += e * calm(d * s + e * .012); }
  skin = vec4(normalize(n), s); core = vec4(normalize(c), raw(d * s)); }` });
  s.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); return { s, o, n: 0, h: SIZE / (bow ? 128 : 32) };
};
const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
/** Draws the next stripe; true when the picture is complete. */
const stripe = (R, b) => { const h = b.h, was = R.autoClear; R.autoClear = false; b.o.scissorTest = true; b.o.scissor.set(0, b.n * h, SIZE, h); R.setRenderTarget(b.o); R.render(b.s, flat); R.setRenderTarget(null); R.autoClear = was; if (++b.n * h < SIZE) return false; b.o.scissorTest = false; b.s.children[0].material.dispose(); return true; };
/** What froze into the ice: hairline cracks with frost along them (red) and thin clouds of tiny bubbles (green), one flat map. */
const veil = (R) => { const o = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }), s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, blending: T.NoBlending, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; ${NOISE}
float sum(vec3 p) { return grain(p) * .55 + grain(p * 2.1 + 4.) * .28 + grain(p * 4.3 + 9.) * .17; }
void main() { vec2 p = u * 2. - 1.; float bend = (sum(vec3(p * 2.2, 1.)) - .5) * .9, w = abs(p.x + bend * .75 + p.y * .18), v = abs(p.y * .8 - p.x * .5 + (sum(vec3(p * 2.6, 6.)) - .5) * 1.1 + .25), out1 = smoothstep(1., .55, length(p)), part = smoothstep(.38, .62, sum(vec3(p * 1.7, 12.)));
  float fine = sum(vec3(p.x * 26., p.y * 7. + bend * 9., 3.)), crack = (1. - smoothstep(.0, .012, w)) + .7 * (1. - smoothstep(0., .009, v)) * part, frost = exp(-w * 11.) * smoothstep(.45, .72, fine) + .6 * exp(-v * 13.) * smoothstep(.5, .75, fine) * part;
  gl_FragColor = vec4(min(crack, 1.) * out1, min(frost, 1.) * out1, 0., 1.); }` }))); return { s, o, run() { R.setRenderTarget(o); R.render(s, flat); R.setRenderTarget(null); } }; };
/** A square net folded around the middle; the map pushes it out to the shape. */
const net = () => { const g = new T.PlaneGeometry(1, 1, NET, NET), p = g.attributes.position, a = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, a.getX(i), a.getY(i), 0); g.boundingSphere = new T.Sphere(new T.Vector3(), 2); return g; };

const material = () => new T.ShaderMaterial({
  transparent: true, blending: T.NoBlending, side: T.BackSide,
  uniforms: { skin: { value: null }, core: { value: null }, skin2: { value: null }, core2: { value: null }, bow: { value: ARROW }, veins: { value: null }, off: { value: new T.Vector2() }, cut: { value: planes }, lit: { value: 0 }, lamp: { value: 0 }, tint: { value: new T.Color(hexNum(D.look.ac)).convertLinearToSRGB() }, gone: { value: 0 }, px: { value: .01 }, page: { value: null }, pane: { value: SPAN * 2.64 } },
  vertexShader: `varying vec3 P, O; uniform sampler2D skin, skin2; uniform float lit; ${OCT} void main() { vec3 d = dir(position.xy); P = d * mix(textureLod(skin, position.xy, 0.).a, textureLod(skin2, position.xy, 0.).a, lit); O = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.); }`,
  fragmentShader: `varying vec3 P, O; uniform mat4 modelMatrix; uniform vec4 cut[${CUTS}], bow[${CUTS}]; uniform float lit, gone, px, pane, lamp; uniform vec3 tint; uniform sampler2D page, skin, core, skin2, core2, veins; uniform vec2 off; mat3 W; ${OCT}${NOISE}
/* the surface in one direction: of the stone, of the arrow, or of the ice on its way from one to the other */
vec4 look(sampler2D a, sampler2D b, vec3 p) { vec2 u = oct(p); vec4 s = lit < .999 ? textureLod(a, u, 0.) : vec4(0.), t = lit > .001 ? textureLod(b, u, 0.) : vec4(0.); s = mix(s, t, lit); s.xyz = normalize(s.xyz + 1e-5); return s; }
/* the way through to the other side: the ice is cut by flat faces, the nearest one ahead ends it */
float inside(inout vec3 p, vec3 r) { vec3 q = p; float a = 3., b = 0.;
  if (lit < .999) { for (int i = 0; i < ${CUTS}; i++) { float d = dot(r, cut[i].xyz); if (d > .001) a = min(a, (cut[i].w - dot(p, cut[i].xyz)) / d); } a = max(a, .02); }
  /* the arrow is one arm and its mirror image: where the ray meets the mirror it goes on in the other arm */
  if (lit > .001) { vec3 o = r; float f = p.x < 0. ? -1. : 1.; q.x *= f; o.x *= f; for (int k = 0; k < 2; k++) { float s = 3.; for (int i = 0; i < ${CUTS}; i++) { float d = dot(o, bow[i].xyz); if (d > .001) s = min(s, (bow[i].w - dot(q, bow[i].xyz)) / d); } s = max(s, .02); float m = o.x < -.001 ? -q.x / o.x : 9.; if (m < s && k == 0) { q += o * m; b += m; o.x = -o.x; f = -f; q.x = .0005; } else { q += o * s; b += s; break; } } q.x *= f; }
  p = mix(p + r * a, q, lit); return mix(a, b, lit); }
vec3 view(vec3 e, vec3 d, float blur) { vec2 q = e.xy + d.xy * (e.z + 1.5) / max(-d.z, .3); return textureLod(page, clamp((q * .805 + off) / pane + .5, .004, .996), blur).rgb; } /* the page stands a little behind the ice */
float box(vec3 d, vec3 c, float s) { return smoothstep(1. - s, 1. - s * .55, dot(d, normalize(c))); }
void main() {
  W = mat3(modelMatrix); W /= length(W[0]); vec3 r = normalize(P - O), p = P, q0 = P; vec4 k0 = look(skin, skin2, P), k1 = look(core, core2, P); vec3 n = normalize(k0.xyz); float ra = k1.a, a = 1.; if (dot(n, r) > -.03) n = normalize(n - r * (dot(n, r) + .03)); float f = clamp(1. + dot(r, n), 0., 1.); f = .045 + .955 * f * f * f * f * f;
  /* light enters by the calm shape under the chips, so the inside stays clear */
  vec3 plain = normalize(mix(n, normalize(k1.xyz), .72 + .2 * ra)); if (dot(plain, r) > -.03) plain = normalize(plain - r * (dot(plain, r) + .03)); vec3 q = refract(r, plain, 1. / 1.31), q1 = q; float far = inside(p, q), way = far; vec4 b = look(core, core2, p); vec3 m = -normalize(b.xyz); float dull = max(ra, b.a);
  if (dot(refract(q, m, 1.31), vec3(1.)) == 0.) { q = reflect(q, m); far += inside(p, q); b = look(core, core2, p); m = -normalize(b.xyz); dull = max(dull, b.a); }
  vec3 e = (modelMatrix * vec4(p, 1.)).xyz, around = textureLod(page, vec2(.5), 6.).rgb; float day = dot(around, vec3(.3, .5, .2)); vec3 c;
  for (int i = 0; i < 3; i++) { vec3 o = refract(q, m, 1.265 + float(i) * .015); if (dot(o, o) == 0.) o = reflect(q, m); o = normalize(W * o); float w = smoothstep(.0, -.42, o.z), l = .5 + .5 * dot(o, normalize(vec3(-.35, .85, .40)));
    vec3 room = mix(around, vec3(1.), .12) * mix(1., .74 + .27 * smoothstep(.1, .75, l), day) + box(o, vec3(-.5, .8, .3), .22) * .15; /* rays that miss the page see a softly lit room in the tone of the page */
    c[i] = mix(room, view(e, o, .5 + dull * 3.2), w)[i]; }
  vec3 col = c * exp(-far * vec3(.098, .070, .064)) + vec3(.018, .021, .026) * min(far, 1.5) * (1. - day);
  /* cracks and frost that lie inside: two bent sheets the ray passes on its way, each at its own depth */
  vec2 ice = vec2(0.); for (int i = 0; i < 2; i++) { vec3 s0 = i == 0 ? vec3(.86, .10, .50) : vec3(-.35, .28, .89), sx = normalize(cross(vec3(0., 1., 0.), s0)), sy = cross(s0, sx); float t = (float(i) * .30 - .16 - dot(P, s0)) / dot(q1, s0); if (t > .03 && t < way - .03) { vec3 h = P + q1 * t; vec2 v = vec2(dot(h, sx), dot(h, sy) * .72) * (i == 0 ? .62 : -.70) + .5; ice += texture2D(veins, v).rg * (i == 0 ? 1. : .7) * smoothstep(.0, .22, abs(dot(q1, s0))); } }
  col = mix(col, mix(around * .55, vec3(.95, .97, 1.), .25 + .75 * (1. - day)), min(ice.x, 1.) * .7); col = mix(col, mix(vec3(.93, .95, .96), vec3(.60, .66, .74), 1. - day), min(ice.y, 1.) * .6);
  vec3 wr = normalize(W * reflect(r, n)), wn = normalize(W * n); float light = box(wr, vec3(-.45, .75, .5), .16) + box(wr, vec3(.9, .1, .35), .05) * .6, sun = dot(wn, normalize(vec3(-.45, .72, .53)));
  /* broken places are dull: they scatter, so they show their own relief and only a haze of the page */
  col = mix(col, textureLod(page, clamp((e.xy * .805 + off) / pane + .5, .01, .99), 5.5).rgb * mix(.46, .87, smoothstep(-.35, .95, sun)) + (1. - day) * vec3(.10, .11, .14) * (1. + sun), ra * .62);
  col = mix(col, mix(around, vec3(1.), .55 * day + .16) * (.72 + .28 * smoothstep(-.6, .5, wr.y)), f * .75) + light * mix(.30, .16, day) * (1. - .75 * ra);
  /* sides that turn away go to a cool grey, and the edges catch a thin line of light */
  float side = smoothstep(.52, .98, 1. + dot(r, normalize(k1.xyz))); col = mix(col, mix(vec3(.50, .54, .62), vec3(.43, .455, .475), day), side * mix(.55, .58, day));
  { float d1 = -9., d2 = -9.; bool ar = lit > .5; vec3 qa = ar ? vec3(abs(q0.x), q0.yz) : q0; for (int i = 0; i < ${CUTS}; i++) { vec4 c4 = ar ? bow[i] : cut[i]; float d = dot(qa, c4.xyz) - c4.w; if (d > d1) { d2 = d1; d1 = d; } else d2 = max(d2, d); } float g = exp(-(d1 - d2) * 62.) * abs(lit * 2. - 1.); col += g * (.10 + .55 * smoothstep(.35, .95, sun)) * mix(.45, .55, day); col *= 1. - g * .22 * smoothstep(.1, -.6, sun); }
  col += (1. - day) * vec3(.055, .065, .085); { float g = ra * box(wr, vec3(-.3, .7, .6), .55); col += g * .12; }
  float al = 1.;
  /* on the dark ground of the footer a cool light from above and behind brings the arrow out */
  { float v = 1. - max(dot(-normalize(W * r), wn), 0.); col += lit * (1. - day) * (vec3(.62, .74, 1.) * (.10 + .55 * v * v) * smoothstep(-.7, .9, wn.y - wn.x * .3) + vec3(1., .97, .92) * pow(max(dot(wr, normalize(vec3(-.3, .8, .5))), 0.), 5.) * .42 + vec3(.05, .06, .08)); }
  /* in the footer it burns from inside: the faces nearly white, the turned sides in the blue of the page, and the ice still to be felt in it */
  if (lamp > .001) { float v = max(dot(-normalize(W * r), wn), 0.), face = smoothstep(.38, .90, v), body = clamp(.90 + .10 * dot(col, vec3(.4)) * 2. - .05 * ra, 0., 1.); vec3 hot1 = mix(mix(tint, vec3(.62, .76, 1.), .55), vec3(.985, .992, 1.), face) * mix(1., body, .5); col = mix(col, hot1, min(lamp, 1.)); }
  if (gone > .001) { /* it goes the way clear ice goes: the body is seen through first, the bright edges stay a moment longer */ float k = gone * gone * (3. - 2. * gone), v = 1. - max(dot(-normalize(W * r), wn), 0.); al *= 1. - smoothstep(0., 1., clamp(k * 1.4 - v * .4 * (1. - k), 0., 1.)); }
  gl_FragColor = vec4(clamp(col, 0., 1.) * a * al, a * al);
}` });

export class Rock extends View {
  static OWN = { aa: true };
  constructor() {
    const el = document.createElement('button'); el.id = 'rock'; el.type = 'button'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i class="sh"><b></b></i><canvas></canvas>'; document.body.prepend(el);
    super(el.lastChild, 24); this.shade = el.firstChild; this.glint = this.shade.firstChild; this.el = el; this.dpr = Math.min(devicePixelRatio || 1, 1.6);
    this.pane = new Pane(touch ? 256 : 640); this.map = new T.CanvasTexture(this.pane.c); this.map.minFilter = T.LinearMipmapLinearFilter; this.map.generateMipmaps = true; this.mat = material(); this.make(); this.mat.uniforms.page.value = this.map; this.mesh = new T.Mesh(net(), this.mat); this.scene.add(this.mesh); this.camera.position.z = 1.32 / Math.tan(12 * Math.PI / 180);
    Object.assign(this, { x: innerWidth * .52, y: -200, vx: 0, vy: 0, to: 0, gone: 0, spot: null, wait: 0, av: new T.Vector3(.3, .4, .1), turn: new T.Quaternion(), face: new T.Quaternion(), dq: new T.Quaternion(), ax: new T.Vector3(), ax2: new T.Vector3(), free: -9, passed: true /* 30 Dec: it no longer crosses the big name */, seed: 3, sy: 0, big: 1, hot: 0, tm: 0, grip: null, ptr: null, look: 0 }); this.water = null; this.still = 0; this.grow = 1; this.wire(); this.idle();
  }
  dispose() { /* it outlives the pages */ }
  warm() { return [[this.scene, this.camera]]; }
  /** The stone is made while the page loads: shaders first, beside the page, then a few stripes in every frame. The arrow waits. */
  async make() {
    while (document.querySelector('#load')) await new Promise((y) => setTimeout(y, 60)); /* never beside the loader */
    const R = this.glx, u = this.mat.uniforms, frame1 = () => new Promise((y) => { setTimeout(y, 0); requestAnimationFrame(y); }), ready1 = (b) => { R.setRenderTarget(b.o); const p = R.compileAsync(b.s, flat).catch(() => {}); R.setRenderTarget(null); return p; };
    const a = bake(false), v = veil(R); await Promise.all([ready1(a), ready1(v)]); while (!stripe(R, a)) await new Promise(requestAnimationFrame); v.run(); [u.skin.value, u.core.value] = a.o.textures; u.veins.value = v.o.texture; this.made = true; this.force = true;
    await new Promise((y) => setTimeout(y, 2500)); const b = bake(true); await ready1(b); while (!stripe(R, b)) await new Promise((y) => setTimeout(y, 60)); [u.skin2.value, u.core2.value] = b.o.textures; this.bent = true;
  }
  get seen() { return !document.body.classList.contains('nohf'); } set seen(v) { /* always at work, also just outside the window */ }
  route(name) { this.home = name === 'home'; this.page = name; this.near = null; this.pass = null; this.crowd = false; this.fit1 = 1; this.seed = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 19; this.sy = 0; this.spot = null; stage.name = null; this.slip = 0; }
  resize() { this.mat.uniforms.px.value = 2.64 / this.h; }
  /* How long nobody has moved (seconds in this.still). */
  idle() {
    const wake = (e) => { if (e.type === 'pointermove') { const p = this.at1; this.at1 = [e.clientX, e.clientY]; if (!p || Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 2) return; } this.still = 0; };
    ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((n) => addEventListener(n, wake, { passive: true, capture: true }));
  }
  /** The thing to click below this point; a tap on the stone goes through to it. */
  under(x, y) { const e = document.elementsFromPoint(x, y).find((n) => !this.el.contains(n)); return e?.closest?.('a,button,input,textarea,select,[role=button],.fan,.row') ? e : null; }
  /** Is this point on the stone itself? Measured along its long axis as it lies now, so every side of it answers alike, with a margin that makes it easy to catch. */
  onStone(x, y) { const S = this.w0 || 236, k = S * this.big * (this.zoom || 1), a = this.ax2.set(0, 1, 0).applyQuaternion(this.turn), ux = a.x * k * .23, uy = -a.y * k * .23, dx = x - this.x, dy = y - this.y, l = ux * ux + uy * uy, q = l ? clamp((dx * ux + dy * uy) / l, -1, 1) : 0; return Math.hypot(dx - ux * q, dy - uy * q) < k * .25 + (touch ? 16 : 30); }
  wire() {
    const el = this.el; let last = 0;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && !this.grip) return; const now = performance.now(), p = this.ptr, dt = Math.max(8, now - last) / 1000; last = now; this.ptr = [e.clientX, e.clientY];
      const g = this.grip; if (g) { if (g.id !== e.pointerId) return; const vx = (e.clientX - p[0]) / dt, vy = (e.clientY - p[1]) / dt; g.vx = mix(g.vx, vx, .5); g.vy = mix(g.vy, vy, .5); g.at = now; g.far += Math.hypot(e.clientX - p[0], e.clientY - p[1]); return; }
      if (this.away || this.dive) { el.style.pointerEvents = 'none'; this.on = false; return; } { const c = e.target.closest?.('.tile'); this.over1 = c; this.cover = this.low1 && !!c; } const on = !this.cover && this.onStone(e.clientX, e.clientY), was = this.on; this.on = on;
      if (!on) { if (was) el.style.pointerEvents = 'none'; return; } el.style.pointerEvents = 'auto';
      if (p && !this.to) { /* the passing mouse only turns it a little; it must not run away from the hand */ const vx = clamp((e.clientX - p[0]) / dt, -900, 900), vy = clamp((e.clientY - p[1]) / dt, -900, 900); this.av.x += vy * .0003; this.av.y += vx * .0003; }
    }, { passive: true });
    const down = (e) => { if (e.button || this.grip) return; el.setPointerCapture(e.pointerId); this.ptr = [e.clientX, e.clientY]; last = performance.now(); this.grip = { id: e.pointerId, dx: this.x - e.clientX, dy: this.y - e.clientY, vx: 0, vy: 0, far: 0, at: last }; }; el.addEventListener('pointerdown', down);
    addEventListener('pointerdown', (e) => { /* behind the pictures the page lies over it: what sticks out can still be taken */ if (this.low1 && !this.away && !this.dive && !el.contains(e.target) && !e.target.closest?.('a,button,input,textarea,select,[role=button],#dock') && this.onStone(e.clientX, e.clientY)) { e.preventDefault(); down(e); } });
    const up = (e) => {
      const g = this.grip; if (!g || g.id !== e.pointerId) return; this.grip = null; this.moved = g.far > 8; if (this.to || !this.moved) return; const live = performance.now() - g.at < 90;
      if (live) { this.vx = clamp(g.vx, -2600, 2600); this.vy = clamp(g.vy, -2600, 2600); this.av.x += this.vy * .0022; this.av.y += this.vx * .0022; } this.free = this.tm + (live ? 1.5 : .4); this.thrown = this.tm + 8; /* after a throw it stays to be seen: it glides to its next place and does not vanish on the way */ if (e.pointerType !== 'mouse') this.ptr = null;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, up));
    el.addEventListener('click', (e) => {
      if (this.moved && e.detail) { this.moved = false; return; } if (this.clear > .4) return; if (this.to) { window.__scrollTo(0); return; } const below = e.detail && this.under(e.clientX, e.clientY); if (below) { below.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY, metaKey: e.metaKey, ctrlKey: e.ctrlKey })); return; }
      this.av.set((Math.random() - .5) * 6, 4, (Math.random() - .5) * 3); this.vx += (Math.random() - .5) * 360; this.vy -= 220; this.free = this.tm + .5; this.pop = 1; sound.note(Math.floor(Math.random() * 8));
    });
  }
  /** Looks for an empty place: words count most, pictures less, white ground nothing. Chance says where to look first. */
  /* the middle of the widest wordless stretch under a picture */
  gapIn(c, q, low) { const l = [], r = document.createRange(), w = document.createTreeWalker(c, 4); for (let n; (n = w.nextNode());) { if (!n.data.trim()) continue; r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width && b.top >= low - 2) l.push([b.left, b.right]); } l.sort((a, b) => a[0] - b[0]); let end = q.left, best = 0, at = q.left + q.width * .6; for (const [a, b] of [...l, [q.right, q.right]]) { if (a - end > best) { best = a - end; at = (a + end) / 2; } end = Math.max(end, b); } return at; }
  search(W, H, S) {
    const small = W < 821, top = Math.max(H * .15, S * .46), m = S * (small ? .44 : .5), s = scrollY / H, wx = mix(m, W - m, soft(.3, .7, noise(s * .7 + 3, this.seed))), wy = mix(H * .18, H * .74, noise(s * .9 + 9, this.seed + 5)), full = [], q = this.range ||= document.createRange();
    for (const o of this.pane.list) { if (!o.e.isConnected || !o.kind) continue; let a = 1; for (const s of o.fade) a *= +s.opacity; if (a < .15 && o.kind === 2) continue; if (o.kind === 2) { q.selectNodeContents(o.n); for (const r of q.getClientRects()) if (r.bottom > 0 && r.top < H) full.push([r.left, r.top, r.right, r.bottom, 3.2]); } else { const r = o.e.getBoundingClientRect(); if (r.bottom > 0 && r.top < H && !(o.e.tagName === 'CANVAS' && r.width > W * .9)) full.push([r.left, r.top, r.right, r.bottom, 1]); } }
    for (const e of document.querySelectorAll('.reel .rc')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) full.push([r.left, r.top, r.right, r.bottom, 2, 1]); } /* the picture that grows lives in a canvas as wide as the page */
    for (const e of document.querySelectorAll('.says figure,.role')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < H && r.right > 0 && r.left < W) full.push([r.left, r.top, r.right, r.bottom, 1]); } /* whole cards: their words move */
    for (const e of document.querySelectorAll('#dock,#sr1.on,.brand,.hero .sr0')) { const r = e.getBoundingClientRect(); full.push([r.left, r.top, r.right, r.bottom, 3]); } if (this.home && stage.name) { const n = stage.name; full.push([n[0], n[1] - scrollY, n[2], n[3] - scrollY, 3.2]); if (n[4]) full.push([n[4], n[5] - scrollY, n[6], n[7] - scrollY, 2.4]); }
    const pile = document.querySelector('#pile'); if (pile) { const r = pile.getBoundingClientRect(); full.push([r.left, r.top + r.height * .35, r.right, r.bottom, 1.6]); }
    const a = S * .33, b = S * .42, cost = (x, y) => { let c = Math.hypot((x - wx) / W, (y - wy) / H) * .22; for (const f of full) { const w = Math.min(x + a, f[2]) - Math.max(x - a, f[0]), h = Math.min(y + b, f[3]) - Math.max(y - b, f[1]); if (w > 0 && h > 0) c += (w * h / (4 * a * b) + .12) * f[4]; } let far = Math.min(x, W - x, y, H - y); for (const f of full) far = Math.min(far, Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3]))); for (const f of full) if (f[5]) c += .6 * clamp(1 - Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3])) / (S * 1.7)); return c - clamp(far / (S * 1.5)) * 1.1 + (this.shun ? Math.max(0, .9 - Math.hypot(x - this.shun[0], y - this.shun[1]) / (S * 1.6)) : 0); }; /* the middle of the largest empty place wins */
    let best = this.spot ? cost(...this.spot) - .06 : 1e9, at = this.spot; for (let i = 0; i < 11; i++) for (let j = 0; j < 8; j++) { const x = mix(m, W - m, i / 10), y = mix(top, H - S * .5, j / 7), c = cost(x, y); if (c < best) { best = c; at = [x, y]; } }
    /* it never lies on words or pictures: where the page is full it takes the widest gap and gets smaller, and where there is no gap at all it stays away */
    const clear = (x, y) => { let d = 1e4; for (const f of full) d = Math.min(d, Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3]))); return d / (S * .5); };
    let k = clear(...at); if (k < 1 && !small) { let top1 = this.spot ? clear(...this.spot) * 1.12 : k; if (this.spot && top1 > k) { at = this.spot; } for (let i = 0; i < 25; i++) for (let j = 0; j < 13; j++) { const x = mix(S * .3, W - S * .3, i / 24), y = mix(S * .3, H - S * .3, j / 12), c = clear(x, y); if (c > top1) { top1 = c; at = [x, y]; } } k = clear(...at); }
    /* the way there leads over words: then it does not travel, it dissolves here and comes out there */
    if (!small && !this.hop && !this.gone && !this.low1 && !this.pass && !this.grip && !this.to && !this.slip && this.quiet > .22) { const go1 = Math.hypot(at[0] - this.x, at[1] - this.y); if (go1 > S * .3) { let over = false; for (let i = 0; i <= 8 && !over; i++) over = clear(mix(this.x, at[0], i / 8), mix(this.y, at[1], i / 8)) < .42; this.hop = over && !(this.tm < this.thrown); } }
    this.crowd = !small && k < (this.crowd ? .56 : .48); this.fit1 = clamp(k, .5, 1); this.spot = at;
    /* the more room there is, the bigger it gets and the wider it roams */
    let room = Math.min(at[0], W - at[0], at[1], H - at[1]); for (const f of full) room = Math.min(room, Math.hypot(Math.max(f[0] - at[0], 0, at[0] - f[2]), Math.max(f[1] - at[1], 0, at[1] - f[3]))); this.room = clamp((room / S - .42) / .75);
  }
  /** Among the projects: the strip with the title under the hovered picture, else under the one nearest to the middle of the window. */
  gap(W, H, S) {
    let best = 1e9, at = null, e = null; const was = this.near, grid1 = document.querySelector('.sec.work .tiles'); this.band = grid1 ? parseFloat(getComputedStyle(grid1).rowGap) || 0 : 0; for (const c of document.querySelectorAll('.sec.work .tile')) { const q = c.getBoundingClientRect(); if (!q.width || q.bottom < 90 || q.top > H - 60) continue; const n = (c.querySelector('.cp') || c.querySelector('strong')).getBoundingClientRect(), low = c.querySelector('.pic')?.getBoundingClientRect().bottom ?? n.top, y = low + (n.bottom - low + this.band) / 2; if (y < 110 || y > H - 120) continue; const d = (c === this.over1 ? -1e6 : 0) + Math.abs(y - H * .5) + (c === was ? -60 : 0) + Math.abs(q.left + q.width / 2 - this.x) * .15; if (d < best) { best = d; at = [this.gapIn(c, q, low), y]; e = c; } }
    if (!at) return false; this.near = e; this.spot = at; this.room = 0; return true;
  }
  /** How bright the ground under the stone is: spots of light only show on a bright one. */
  ground() { let v = 1; for (const o of this.pane.list) if (!o.kind && o.e.isConnected) { const r = o.e.getBoundingClientRect(); if (r.left < this.x && r.right > this.x && r.top < this.y + 60 && r.bottom > this.y + 60) { const c = o.s.backgroundColor.match(/[\d.]+/g); if (c && !(+c[3] < .5)) v = (+c[0] * .3 + +c[1] * .59 + +c[2] * .11) / 255; } } this.bright = soft(.6, .95, v); }
  update(dt, t) {
    if (!this.made) { this.el.style.visibility = 'hidden'; return false; }
    this.rest = (this.rest || 0) + dt; if (!this.force && this.rest < .0125) return false; dt = Math.min(this.rest, .1); this.rest = 0; /* sixty pictures a second, also on a quicker screen */
    /* a slow machine gets fewer pixels, not fewer frames (gfx in gl.js) */
    if (gfx.k !== this.kk) { this.kk = gfx.k; this.dpr = Math.max(.8, Math.min(devicePixelRatio || 1, 1.6) * gfx.k); this.fine = 0; this.sharp = 0; this.fit(); }
    dt = Math.min(dt, .05); this.tm = t; const el = this.el, S = this.w0 = el.offsetWidth, W = document.documentElement.clientWidth, H = innerHeight, small = W < 821, y = scrollY, ds = y - this.sy; this.sy = y; if (!document.body.classList.contains('go')) return;
    const go = (v) => 1 - Math.exp(-v * dt), Z = this.zoom = mix(this.zoom || 1, this.to ? this.low || 1 : this.pass ? PASS : this.low1 ? (this.over1 && this.near === this.over1 ? .84 : .66) : 1.05 * (this.fit1 || 1), go(this.fit1 < 1 ? 3.2 : 1.6)), hey = document.querySelector('.hey')?.getBoundingClientRect(), end = !!hey && hey.top < H * (this.to ? .88 : .80) && y > 40, g = this.grip; this.R = S * .36 * Z;
    if (end !== !!this.to) { this.to = +end; el.tabIndex = end ? 0 : -1; if (end) { el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Back to top'); } else { el.setAttribute('aria-hidden', 'true'); el.removeAttribute('aria-label'); if (document.activeElement === el) el.blur(); } el.classList.toggle('end', end); }
    this.still += dt; if (g || document.body.matches('.mn,.insp') || document.querySelector('.cal.on,#dash,dialog[open]') || document.activeElement?.matches?.('input,textarea,select,[contenteditable]')) this.still = 0;
    /* the immersive section has the screen to itself: the stone goes at once and comes back, by magic, at a new place when it is over */
    /* it never lies over words: where they come under it, it dissolves, and it comes back at an empty place (30 Dec, the user) */
    if (t - (this.asked ?? -9) > .1 || t < this.asked) { this.asked = t; const [x, q] = this.away && this.gone >= 1 && this.spot ? this.spot : [this.x, this.y], a = S * Z * .34 + 8, b = S * Z * .44 + 8, e = clamp(ds * 6, -90, 90), hit = (r) => !!r && r.right > x - a && r.left < x + a && r.bottom > q - b && r.top < q + b, pile = document.querySelector('#pile')?.getBoundingClientRect(); this.worded = !small && !end && !this.dove && !g && !(t < this.free) && (words(x - a, q - b + Math.min(e, 0), x + a, q + b + Math.max(e, 0)) || [...document.querySelectorAll('.says figure,.role')].some((c) => hit(c.getBoundingClientRect())) || !!pile && hit({ left: pile.left, right: pile.right, top: pile.top + pile.height * .35, bottom: pile.bottom })); }
    const fly = document.querySelector('.fly')?.getBoundingClientRect(), full = document.querySelector('.reel .rc')?.getBoundingClientRect(), tl = document.querySelector('.sec.work .tiles')?.getBoundingClientRect(), row1 = document.querySelector('.says .row')?.getBoundingClientRect(), moving = !!row1 && row1.top < H * .62 && row1.bottom > H * .38, busy = (!!this.crowd || moving) && !(t < this.thrown) && !end && !g && !this.pass && !this.low1 && !(tl && tl.top < H * .7 && tl.bottom > H * .3), dp = fly ? -fly.top / (fly.height - H) : 9, dive = this.dive = !!fly && stage.path && !end && fly.top < H * .4 && dp < 1.04 /* it lies in the middle until the section has gone */, away0 = (!dive && !end && !g && this.worded || !dive && busy || !!fly && !stage.path && fly.top < H * .4 && fly.bottom > H * .8 || !dive && !!full && full.bottom > H * .45 && full.top < H * .55 && Math.max(full.left, W - full.right) < S * (this.away ? 1.15 : 1) && Math.max(full.top, H - full.bottom) < S * (this.away ? 1.0 : .85)), U = this.mat.uniforms, held1 = this.turned && t - this.turned < .6 && t >= this.turned && !dive, away = held1 ? !!this.away : away0; /* it never changes its mind twice within a moment: that would flicker */ if (dive) this.still = 0; if (away !== !!this.away) { this.away = away; this.turned = t; if (away) { this.slip = 0; this.grip = null; this.on = false; this.shy = !!this.worded; el.style.pointerEvents = 'none'; } else { if (this.shy && this.spot) this.goal = [...this.spot]; else this.spot = null; this.back = true; } }
    /* "Inside the stone" (path.js): it goes to the middle of the window and waits there; the section takes its place, lets the visitor in, and hands it back at the end */
    if (dive !== !!this.dove) { this.dove = dive; if (dive) { this.slip = 0; this.grip = null; this.on = this.crowd = this.hop = false; this.pass = null; this.fit1 = 1; el.style.pointerEvents = 'none'; } else { this.spot = null; this.wait = 0; this.goal = [this.x, this.y]; } }
    { const v = dive ? stage.veil || 0 : 0; if (v !== this.veiled) { this.veiled = v; el.style.opacity = v ? 1 - v : ''; } }
    this.quiet = Math.abs(ds) > .5 ? 0 : (this.quiet || 0) + dt; if (this.hop && (g || end || this.low1 || this.pass || away)) this.hop = false; if (this.hop && this.gone >= 1 && this.spot) { this.hop = false; [this.x, this.y] = this.spot; this.goal = [...this.spot]; this.vx = this.vy = 0; }
    this.gone = calm ? +away : clamp(this.gone + (away || this.hop ? dt / .38 : -dt / (dive ? .35 : 1.1))); el.style.visibility = away && this.gone >= 1 ? 'hidden' : ''; if ((busy || this.worded) && !dive && this.gone >= 1 && t > this.wait) { this.wait = t + .3; this.pane.far = Math.max(W, H); if (!(this.low1 && this.gap(W, H, S))) this.search(W, H, S); }
    if (away && this.gone >= 1) return this.stood ? false : (this.stood = true, U.gone.value = 1, undefined);
    /* among the work pictures it goes behind them and only looks out between them; it changes sides before it touches the first one */
    { const w = document.querySelector('.sec.work .tiles')?.getBoundingClientRect(), m = this.R * (this.low1 ? 2.05 : 1.7) /* leaves later than it came, so that it never flickers at the edge */, low = !!w && !end && w.top < this.y + m && w.bottom > this.y - m; if (low !== !!this.low1) { this.low1 = low; el.classList.toggle('low', low); this.pane.bare = low; this.cover = false; if (this.at0) this.at0[2] = -9; } document.documentElement.classList.toggle('hold', low && !touch && (!!g || !!this.on)); }
    /* where to be */
    let gx, gy, K = 4.2, D = 3.9; const free = !g && t < this.free && !end && !dive; /* a thrown stone, too, goes to the middle at once when the tunnel section begins */
    if (dive) { gx = W / 2; gy = H / 2; K = 16; D = 7.6; this.spot = null; if (dp > .5 && this.veiled >= 1) { this.x = gx; this.y = gy; this.vx = this.vy = 0; } }
    else if (end) { const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')), at = hey.top + hey.height * (small ? .3 : .45), links = document.querySelector('.fc .lg')?.getBoundingClientRect(); gx = W - pad - S * .36 - (small ? 14 : clamp(W * .07, 48, 140)); gy = at < S * .62 && links ? (small ? links.top + links.height / 2 : Math.max(S * .5, links.top - S * .5)) : Math.min(at, H - S * .5 - (small ? 84 : 20)); this.low = !small && links ? clamp((links.top - gy) / (S * .5), .62, 1) : 1; K = 30; D = 9; gy += Math.sin(t * .8) * S * .025 - this.hot * S * .06; }
    else { if (t > this.wait || !this.spot) { this.wait = t + (this.low1 ? .12 : Math.abs(ds) < .5 ? .6 : .3); this.pane.far = Math.max(W, H); if (!(this.low1 && this.gap(W, H, S))) this.search(W, H, S); this.ground(); } [gx, gy] = this.spot; { /* never a straight line and never the same way twice; a new place is approached with a slow start */
        const c = this.goal ||= [gx, gy], k = go(2.3), w = S * (this.low1 || this.pass ? .03 : (this.fit1 < 1 ? .02 : .08) + (this.room || 0) * .30); if (Math.hypot(this.x - c[0], this.y - c[1]) > W * .6) { c[0] = this.x; c[1] = this.y; } c[0] += (gx - c[0]) * k; c[1] += (gy - c[1]) * k; gx = c[0] + (Math.sin(t * .37) + .45 * Math.sin(t * .83 + 2)) * w; gy = c[1] + (Math.sin(t * .51 + 1) + .4 * Math.sin(t * 1.07 + 4)) * w * .8; } }
    /* once a visit it crosses the big name, slowly and large, so that the letters can be seen bending in it; a grab or a scroll ends that */
    if (this.pass) { const n = stage.name, u = clamp((t - this.pass) / 9), e = u * u * (3 - 2 * u); if (u >= 1 || y > 60 || g || end || away || !this.home || !n) { this.pass = null; this.spot = null; this.wait = 0; this.goal = [this.x, this.y]; } else { const m = S * PASS * .30, to = (n[4] ? Math.min(n[2], n[4]) : n[2]) - m; gx = mix(n[0] + m * 1.1, Math.max(to, n[0] + m * 1.2), e); gy = (n[1] + n[3]) / 2 - y - S * .08 + Math.sin(u * Math.PI * 1.6 + .4) * S * .13; K = 7; D = 5.2; } }
    if (this.on && !g && !end && !touch && !this.pass) { gx = this.x; gy = this.y; K = 0; D = 14; } /* the mouse is on it: it waits to be taken */
    if (!this.here && this.home && !calm && y < 40 && !this.passed) { if (stage.name && t > (this.hold ||= t + 1.3)) { this.passed = true; this.pass = t; const n = stage.name; gx = n[0] + S * PASS * .33; gy = (n[1] + n[3]) / 2 - S * .03; this.zoom = PASS; this.gone = 1; } else if (t < (this.late ||= t + 4)) { el.style.visibility = 'hidden'; return false; } }
    { const k = this.pass ? 1.6 : 1; if (k !== (this.sharp || 1) && (k > 1 || Z < 1.2)) { this.sharp = k; this.pane.size(k > 1 ? 1024 : touch ? 256 : 640); this.map.dispose(); this.fine ||= this.dpr; this.dpr = k > 1 ? Math.min(devicePixelRatio || 1, 1.6) * gfx.k * k : this.fine; this.fit(); } }
    if (!this.here || this.back) { this.here = true; this.x = gx; this.y = gy; this.vx = 0; this.vy = -60; if (this.back) this.av.set(1, 7, .5); this.back = false; }
    const held = g && !this.to, n = Math.max(1, Math.ceil(dt * 120)), h1 = dt / n, was0 = this.vx, was1 = this.vy; if (held) { gx = this.ptr[0] + g.dx; gy = this.ptr[1] + g.dy; K = 420; D = 34; } /* in the hand it hangs on a stiff spring, so it has weight */
    if (!end && !held && !dive && ds) { const pull = clamp(ds, -160, 160); this.vy -= pull * 1.05; this.av.x += pull * .0028; this.av.y += pull * .0008; } /* the page takes it along and makes it roll */
    if (free) { K = 0; D = .8; } for (let i = 0; i < n; i++) { this.vx += ((gx - this.x) * K - this.vx * D) * h1; this.vy += ((gy - this.y) * K - this.vy * D) * h1; this.x += this.vx * h1; this.y += this.vy * h1; }
    if (held) { /* held off its middle it swings round the hand, and it tips over in the way it is moved */
      const fx = (this.vx - was0) / dt, fy = (this.vy - was1) / dt, m = 1 / (this.R * this.R + 1), q = go(9); this.av.z += clamp((-g.dx * fy + g.dy * fx) * m * -.9, -60, 60) * dt; this.av.x += (clamp(this.vy * .0032, -5, 5) - this.av.x) * q; this.av.y += (clamp(this.vx * .0032, -5, 5) - this.av.y) * q; }
    if (free) { const m = this.R; for (const [p, v, a] of [['x', 'vx', W], ['y', 'vy', H]]) { if (this[p] < m && this[v] < 0 || this[p] > a - m && this[v] > 0) { sound.knock(clamp(Math.abs(this[v]) / 1800), 1.2); const o = v === 'vx' ? 'vy' : 'vx', side = this[p] < m ? 1 : -1; this[p] = clamp(this[p], m, a - m); this[v] *= -.62; /* a heavy knock: it loses speed, and rubbing along the wall sets it turning */ this.av.z += clamp(this[o] * side * (v === 'vx' ? .004 : -.004), -5, 5); this[o] *= .86; this.av.multiplyScalar(.8); } } }
    if (!g && !end) { const fast = Math.max(700, Math.hypot(this.vx, this.vy)); this.vx += clamp(stage.hit[0], -900, 900); this.vy += clamp(stage.hit[1], -900, 900); this.av.z -= clamp(stage.hit[0] * .004, -2, 2); const now = Math.hypot(this.vx, this.vy); if (now > fast) { this.vx *= fast / now; this.vy *= fast / now; } } stage.hit[0] = stage.hit[1] = 0;
    if (calm && !held) { this.x = gx; this.y = gy; }
    this.hot += ((this.on && !g ? 1 : 0) - this.hot) * go(9); this.pop = Math.max(0, (this.pop || 0) - dt * 2.2);
    /* left alone for a while it turns clear, and it stays away as long as nobody moves; then it comes back the same way at another empty place */
    if (Math.abs(ds) > 1 || this.on || g || end || away || dive || this.gone || free || calm || this.low1 || this.pass) this.slip = 0; else if (!this.slip && this.still > 8.5) this.slip = 1e-4;
    if (this.slip) { this.slip += dt; if (this.still < .2) { if (this.clear >= 1) { this.shun = [this.x, this.y]; this.spot = null; this.search(W, H, S); this.shun = null; [this.x, this.y] = this.spot; this.goal = [...this.spot]; this.wait = t + 5; this.vx = this.vy = 0; } this.slip = 0; } }
    this.clear = clamp((this.clear || 0) + (this.slip ? dt / 1.8 : -dt / (dive ? .35 : 1.3))); const seen1 = Math.max(this.gone, this.clear); this.mesh.visible = seen1 < 1;
    this.big = (1 - .06 * soft(0, 1, seen1)) * (1 + Math.sin(this.pop * Math.PI) * .05);
    /* turning: a heavy thing keeps its swing for long and comes down to a calm roll whose axis wanders */
    const rest = go(held ? .2 : .85); this.av.x += (.07 + .05 * Math.sin(t * .23) - this.av.x) * rest; this.av.y += (.20 + .06 * Math.sin(t * .31 + 2) - this.av.y) * rest; this.av.z += (.05 * Math.sin(t * .19 + 4) - this.av.z) * rest; const l = Math.min(this.av.length(), 14);
    if (l && !calm) this.turn.premultiply(this.dq.setFromAxisAngle(this.ax.copy(this.av).normalize(), l * dt)).normalize(); if (end) this.turn.slerp(this.dq.setFromAxisAngle(this.ax.set(.1, 1, .08).normalize(), Math.sin(t * .5) * mix(.42, .10, this.hot)), go(mix(2.2, 6, this.hot))); this.mesh.quaternion.copy(this.turn); this.mesh.scale.setScalar(this.big * (1 - .30 * (this.lit || 0))); /* the arrow smaller than the stone, 28 Dec; was 1 + .12 */
    /* the lamp, only in the footer: it comes up softly and then burns without the least trembling; under the mouse a little brighter. The halo in the style sheet is only touched when it changes: making it anew in every frame flickers */
    { const up = end && this.lit > .9; this.burn = clamp((this.burn || 0) + (up ? dt / 1.4 : this.still < .5 ? -dt / .4 : -dt / .7)); const k = this.lampK = Math.round((calm ? +(this.burn > 0) : ((b) => (b < .10 ? b * 5 : b < .17 ? .12 : b < .26 ? .75 : b < .33 ? .25 : soft(.33, .85, b)))(this.burn) /* it comes on like a tube: two short blinks, then it burns steadily */) * (.92 + .08 * this.hot) * 100) / 100; U.lamp.value = k; if (k !== this.lampS) { this.lampS = k; el.style.setProperty('--lamp', k); el.classList.toggle('lamp', k > 0); } if (k > 0 || stage.lamp) { stage.lamp = k > 0 ? { x: this.x, y: this.y, k } : null; const f = document.querySelector('.ft .glow'); if (f && end) { const q = f.parentElement.getBoundingClientRect(); f.style.transform = `translate3d(${(this.x - q.left).toFixed(1)}px,${(this.y - q.top).toFixed(1)}px,0)`; f.style.opacity = k; } } }
    stage.stone = { x: this.x, y: this.y, unit: S * Z * this.big / 2.64, q: this.mesh.quaternion, on: !end, grip: !!g, seen: 1 - seen1 /* the tunnel opens only out of a stone that can be seen */, t };
    U.gone.value = seen1; this.bow = clamp((this.bow || 0) + (end && this.bent ? dt : -dt) / (calm ? .01 : 1.15)); U.lit.value = this.lit = soft(0, 1, this.bow); /* the ice melts from the stone into the arrow and back */ this.mesh.position.y = .27 * this.lit * this.big;
    if (!touch && !g && this.ptr && !away && !dive) { const on = !this.cover && this.onStone(...this.ptr); if (on !== this.on) { this.on = on; el.style.pointerEvents = on ? 'auto' : 'none'; } }
    el.style.transform = `translate3d(${(this.x - S / 2).toFixed(2)}px,${(this.y - S / 2).toFixed(2)}px,0) scale(${Z.toFixed(4)})`;
    /* its shadow lies soft and wide on the page, and the light that went through the ice falls as a bright spot into it; both wander as it turns */
    { const a = this.ax2.set(0, 1, 0).applyQuaternion(this.turn), r = Math.atan2(-a.x, a.y), sway = Math.sin(r * 2) * .5, gone = 1 - soft(0, 1, seen1), day = this.day = mix(this.day ?? 1, this.bright ?? 1, go(4)); this.shade.style.transform = `translate3d(${(S * (.05 + sway * .07)).toFixed(1)}px,${(S * (.15 - .04 * Math.abs(a.z))).toFixed(1)}px,0) rotate(${(-.62 + sway * .35).toFixed(3)}rad) scale(${(.96 + .06 * Math.abs(a.z)).toFixed(3)},${(1 - .10 * Math.abs(a.z)).toFixed(3)})`; this.shade.style.opacity = (gone * (1 - this.lit) * (1 - (this.lampK || 0) * .8)).toFixed(3); this.glint.style.opacity = (day * (.8 + .2 * Math.sin(r * 3 + a.z * 4))).toFixed(3); }
    const calm1 = !held && !seen1 && Math.abs(ds) < .5; this.pane.wait = calm1 ? .9 : .3; this.stood = false; /* sixty pictures a second are smooth; screens that run at 120 need no more while it drifts */ if (dive && this.veiled >= 1) return false; if (!this.force && calm1 && !this.pop && !this.gone && dt < .0115 && (this.odd = !this.odd)) return false;
    { /* the picture of the page is made anew only when the page or the stone has moved far enough; what lives on the page (video, 3D) is caught five times a second */
      const p = this.at0 ||= [0, 0, -9, 0, 1], un = S * Z / 2.64; if (this.force || Math.abs(y - p[3]) > .5 || Math.hypot(this.x - p[0], this.y - p[1]) > S * .10 || t - p[2] > (calm1 ? .2 : .1) || Math.abs(Z / p[4] - 1) > .03) { p[0] = this.x; p[1] = this.y; p[2] = t; p[3] = y; p[4] = Z; this.pane.draw(this.x, this.y, S * Z * SPAN, t); this.map.needsUpdate = true; }
      U.off.value.set((this.x - p[0]) / un, (p[1] - this.y) / un); }
    if (touch && t - this.look > .15 && !g) { this.look = t; const r = this.R * .6; el.style.pointerEvents = this.to || ![[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => this.under(this.x + a, this.y + b)) ? 'auto' : 'none'; }
  }
}
