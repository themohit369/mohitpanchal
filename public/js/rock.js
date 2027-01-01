/* A quiet shard of clear ice that keeps the visitor company from the top of a page to its end. It has no colour of its own.
   The shape is baked once; every pixel then follows a ray through the ice onto a picture of what lies behind it (pane.js); red, green and blue leave it a little apart. */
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
  col = mix(col, mix(around, vec3(1.), .55 * day + .16) * (.72 + .28 * smoothstep(-.6, .5, wr.y)), f * .75) + light * mix(.30, .16, day) * mix(.4, 1., lit) * (1. - .75 * ra);
  /* sides that turn away go to a cool grey, and the edges catch a thin line of light */
  float side = smoothstep(.52, .98, 1. + dot(r, normalize(k1.xyz))); col = mix(col, mix(vec3(.50, .54, .62), vec3(.43, .455, .475), day), side * mix(.55, .58, day));
  { float d1 = -9., d2 = -9.; bool ar = lit > .5; vec3 qa = ar ? vec3(abs(q0.x), q0.yz) : q0; for (int i = 0; i < ${CUTS}; i++) { vec4 c4 = ar ? bow[i] : cut[i]; float d = dot(qa, c4.xyz) - c4.w; if (d > d1) { d2 = d1; d1 = d; } else d2 = max(d2, d); } float g = exp(-(d1 - d2) * 62.) * abs(lit * 2. - 1.); col += g * (.10 + .55 * smoothstep(.35, .95, sun)) * mix(.45, .55, day) * mix(.45, 1., lit); col *= 1. - g * .22 * smoothstep(.1, -.6, sun); }
  col += (1. - day) * vec3(.055, .065, .085); { float g = ra * box(wr, vec3(-.3, .7, .6), .55); col += g * .12 * lit; }
  float al = 1.;
  /* on the dark ground of the footer a cool light from above and behind brings the arrow out */
  { float v = 1. - max(dot(-normalize(W * r), wn), 0.); col += lit * (1. - day) * (vec3(.62, .74, 1.) * (.10 + .55 * v * v) * smoothstep(-.7, .9, wn.y - wn.x * .3) + vec3(1., .97, .92) * pow(max(dot(wr, normalize(vec3(-.3, .8, .5))), 0.), 5.) * .42 + vec3(.05, .06, .08)); }
  /* in the footer it burns from inside: the faces nearly white, the turned sides in the blue of the page, and the ice still to be felt in it */
  if (lamp > .001) { float v = max(dot(-normalize(W * r), wn), 0.), face = smoothstep(.38, .90, v), body = clamp(.90 + .10 * dot(col, vec3(.4)) * 2. - .05 * ra, 0., 1.); vec3 hot1 = mix(mix(tint, vec3(.62, .76, 1.), .55), vec3(.985, .992, 1.), face) * mix(1., body, .5); col = mix(col, hot1, min(lamp, 1.)); }
  if (gone > .001) { /* it goes the way clear ice goes: the body is seen through first, the bright edges stay a moment longer */ float k = gone * gone * (3. - 2. * gone), v = 1. - max(dot(-normalize(W * r), wn), 0.); al *= 1. - smoothstep(0., 1., clamp(k * 1.4 - v * .4 * (1. - k), 0., 1.)); }
  gl_FragColor = vec4(clamp(col, 0., 1.) * a * al, a * al);
}` });

/* ---------- how it behaves: written anew on 1 Jan 2027, 06:15 ----------
   One stone, always there. It lies BEHIND the page, so words, pictures and cards simply pass over it, and nothing ever has to fade in or out.
   roam    it floats in the window; a scroll carries it a little, and when the page rests it glides to the largest empty place
   inside  the section one enters through the stone: it stands in the middle, in front of the page, and hands over to that section (stage.veil)
   leave   the footer is near: it rises out of the window over the upper edge
   foot    it falls in from above, in front of the black ground, and the ice becomes the arrow; upwards the same way back */
const BOXES = '.plq,#view img,#view video,#view button,.pill,.tile,.ph,.sh,.dk,.nc,.vs,.says figure,.exp .fan,.exp .xc,.sl li,#pile,.tome,.cal,.dys,.dyf,#dock,#top,.brand,#mzb';

export class Rock extends View {
  static OWN = { aa: true };
  constructor() {
    const el = document.createElement('button'); el.id = 'rock'; el.type = 'button'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i class="sh"><b></b></i><canvas></canvas>'; document.body.prepend(el);
    super(el.lastChild, 24); this.el = el; this.shade = el.firstChild; this.glint = this.shade.firstChild; this.dpr = Math.min(devicePixelRatio || 1, 1.6);
    this.pane = new Pane(touch ? 256 : 640); this.map = new T.CanvasTexture(this.pane.c); this.map.minFilter = T.LinearMipmapLinearFilter; this.map.generateMipmaps = true; this.mat = material(); this.mat.uniforms.page.value = this.map; this.mesh = new T.Mesh(net(), this.mat); this.scene.add(this.mesh); this.camera.position.z = 1.32 / Math.tan(12 * Math.PI / 180);
    Object.assign(this, { mode: 'roam', x: innerWidth * .7, y: -400, vx: 0, vy: 0, spot: null, size: 1, want: 1, rest: 0, calmed: false, sy: scrollY, av: new T.Vector3(.3, .5, .1), turn: new T.Quaternion(), dq: new T.Quaternion(), ax: new T.Vector3(), grip: null, ptr: null, over1: false, bow: 0, burn: 0, hot: 0, pop: 0, at0: null, tm: 0, due: 0 });
    this.front(false); this.make(); this.wire();
  }
  dispose() { /* it outlives the pages */ }
  warm() { return [[this.scene, this.camera]]; }
  /** The stone is made while the page loads: shaders first, beside the page, then a few stripes in every frame. The arrow waits. */
  async make() {
    while (document.querySelector('#load')) await new Promise((y) => setTimeout(y, 60)); /* never beside the loader */
    const R = this.glx, u = this.mat.uniforms, ready1 = (b) => { R.setRenderTarget(b.o); const p = R.compileAsync(b.s, flat).catch(() => {}); R.setRenderTarget(null); return p; };
    const a = bake(false), v = veil(R); await Promise.all([ready1(a), ready1(v)]); while (!stripe(R, a)) await new Promise(requestAnimationFrame); v.run(); [u.skin.value, u.core.value] = a.o.textures; u.veins.value = v.o.texture; this.made = true; this.force = true;
    await new Promise((y) => setTimeout(y, 2500)); const b = bake(true); await ready1(b); while (!stripe(R, b)) await new Promise((y) => setTimeout(y, 60)); [u.skin2.value, u.core2.value] = b.o.textures; this.bent = true;
  }
  get seen() { return !document.body.classList.contains('nohf'); } set seen(v) { /* always at work, also just outside the window */ }
  route() { stage.name = null; this.spot = null; this.calmed = false; this.rest = 0; this.sy = scrollY; }
  resize() { this.mat.uniforms.px.value = 2.64 / this.h; this.spot = null; this.calmed = false; }
  front(on) { if (on === this.isFront) return; this.isFront = on; this.el.classList.toggle('low', !on); this.at0 = null; }

  /* ---------- the hand ---------- */
  onStone(x, y) { const k = this.S * this.size, a = this.ax.set(0, 1, 0).applyQuaternion(this.turn), ux = a.x * k * .23, uy = -a.y * k * .23, dx = x - this.x, dy = y - this.y, l = ux * ux + uy * uy, q = l ? clamp((dx * ux + dy * uy) / l, -1, 1) : 0; return Math.hypot(dx - ux * q, dy - uy * q) < k * .25 + (touch ? 12 : 14); }
  wire() {
    const el = this.el, busy = (e) => e.target.closest?.('a,button,input,textarea,select,[role=button],#dock,#top,.fan,.row,.tile,.dk,.dys,#pile,dialog,#menu') && !el.contains(e.target), free = (e) => (this.mode === 'box' ? !!e.target.closest?.('#pile') : this.mode === 'roam' && !busy(e)) && this.onStone(e.clientX, e.clientY);
    addEventListener('pointermove', (e) => {
      const g = this.grip, now = performance.now(); if (e.pointerType === 'mouse' || g) this.ptr = [e.clientX, e.clientY];
      if (g) { if (g.id !== e.pointerId) return; const dt = Math.max(8, now - g.at) / 1000; g.vx = mix(g.vx, (e.clientX - g.x) / dt, .4); g.vy = mix(g.vy, (e.clientY - g.y) / dt, .4); g.far += Math.hypot(e.clientX - g.x, e.clientY - g.y); g.x = e.clientX; g.y = e.clientY; g.at = now; return; }
      if (e.pointerType !== 'mouse') return; const on = free(e); if (on !== this.over1) { this.over1 = on; document.documentElement.classList.toggle('hold', on); }
    }, { passive: true });
    addEventListener('pointerdown', (e) => { if (e.button || this.grip || !free(e)) return; this.ptr = [e.clientX, e.clientY]; this.grip = { id: e.pointerId, dx: this.x - e.clientX, dy: this.y - e.clientY, x: e.clientX, y: e.clientY, vx: 0, vy: 0, far: 0, at: performance.now() }; document.documentElement.classList.add('hold'); });
    addEventListener('mousedown', (e) => { if (this.grip) e.preventDefault(); }); /* no words get marked while the stone is in the hand */
    const up = (e) => {
      const g = this.grip; if (!g || e.pointerId !== undefined && g.id !== e.pointerId) return; this.grip = null; document.documentElement.classList.remove('hold'); this.over1 = false; this.spot = null; this.calmed = false; this.rest = -1.2;
      if (g.far < 8) { this.av.set((Math.random() - .5) * 6, 4, (Math.random() - .5) * 3); this.vy -= 160; this.pop = 1; sound.note(Math.floor(Math.random() * 8)); return; }
      if (performance.now() - g.at < 90) { this.vx = clamp(g.vx, -1800, 1800); this.vy = clamp(g.vy, -1800, 1800); this.av.x += this.vy * .002; this.av.y += this.vx * .002; }
    }; ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, up));
    el.addEventListener('click', () => { if (this.mode === 'foot') window.__scrollTo(0); }); el.addEventListener('pointerenter', () => { this.over1 = true; }); el.addEventListener('pointerleave', () => { this.over1 = false; });
  }

  /* ---------- where there is room ---------- */
  /** Looked for once, when the page has come to rest: the middle of the largest empty place, rather a near one than a far one. */
  search(W, H, again = false) {
    const S = this.S, full = [], put = (r) => { if (r.width > 1 && r.height > 1 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H) full.push([r.left, r.top, r.right, r.bottom]); };
    for (const e of document.querySelectorAll(BOXES)) if (!this.el.contains(e)) put(e.getBoundingClientRect());
    const q = document.createRange(), w = document.createTreeWalker(document.body, 4, (n) => (n.data.trim() && n.parentElement.closest('#view,.tog,.ft') && !n.parentElement.closest('.fly,script,style,[hidden],.sr') ? 1 : 2));
    for (let n; (n = w.nextNode());) { q.selectNodeContents(n); const b = q.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > H) continue; for (const r of q.getClientRects()) put(r); }
    if (stage.name) { const n = stage.name; full.push([n[0], n[1] - scrollY, n[2], n[3] - scrollY]); } const hey = document.querySelector('.ft')?.getBoundingClientRect(); if (hey) put(hey);
    const cap = S * .62, room = (x, y) => { let d = Math.min(x + S * .1, W - x + S * .1, y + S * .1, H - y + S * .1); for (const f of full) { d = Math.min(d, Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3]))); if (d <= 0) return 0; } return Math.min(d, cap); };
    let best = -1e9, at = [W * .62, H * .5], d1 = 0; for (let i = 0; i <= 32; i++) for (let j = 0; j <= 18; j++) { const x = W * (.05 + .9 * i / 32), y = H * (.08 + .84 * j / 18), d = room(x, y), c = d - Math.hypot(x - this.x, y - this.y) * .05; if (c > best) { best = c; at = [x, y]; d1 = d; } }
    if (again && this.spot) { const d = room(...this.spot); if (d > d1 * .7) { at = this.spot; d1 = d; } }
    this.spot = at; this.want = clamp(d1 / (S * .54), .5, 1);
  }

  /* ---------- every frame ---------- */
  update(dt, t) {
    const el = this.el; if (!this.made || !document.body.classList.contains('go')) { el.style.visibility = 'hidden'; return false; } el.style.visibility = '';
    if (gfx.k !== this.kk) { this.kk = gfx.k; this.dpr = Math.max(.8, Math.min(devicePixelRatio || 1, 1.6) * gfx.k); this.fit(); } /* a slow machine gets fewer pixels, not fewer frames */
    dt = Math.min(dt, .05); this.tm = t; const U = this.mat.uniforms, S = this.S = el.offsetWidth, W = document.documentElement.clientWidth, H = innerHeight, small = W < 821, y = scrollY, ds = y - this.sy, go = (v) => 1 - Math.exp(-v * dt); this.sy = y; const out = -S * .75;
    const hey = document.querySelector('.hey')?.getBoundingClientRect(), fly = stage.path ? document.querySelector('.fly')?.getBoundingClientRect() : null, near = !!hey && hey.top < H * 1.3, low = document.documentElement.scrollHeight - H - y < H * .1, foot = !!hey && (hey.top < H * (small ? .84 : .52) || low) && (y > 40 || document.documentElement.scrollHeight <= H + 40);
    const inside = !!fly && !near && fly.top < H * .4 && fly.bottom > H * .30;
    /* 1 Jan 2027 07:11, the user: behind the black box of the tools it was not seen and yet pushed them. There it is now in front: it goes out above, falls into the box and lies among the tools, which it really touches */
    const box = small ? null : document.querySelector('#pile')?.getBoundingClientRect(), g0 = this.grip, inBox = !!box && box.height > S && (this.mode === 'box' ? box.top < H * .62 && box.bottom > H * .30 : box.top < H * .48 && box.bottom > H * .42);
    /* which of the five it is */
    const was = this.mode; let m = was;
    if (was === 'foot') { if (!foot) m = 'leave'; } else if (inside) m = 'inside'; else if (near) { m = 'leave'; if (foot && (calm || this.y <= out * .9 && this.bow <= 0)) m = 'foot'; } else if (was === 'inside') { if (!inside) m = 'roam'; } else if (was === 'leave') { const up = calm || this.y <= out * .9; m = inBox ? (up ? 'box' : 'leave') : this.isFront && !up ? 'leave' : 'roam'; } else if (was === 'box') { if (!inBox && !g0) m = 'leave'; } else if (inBox && !g0) m = 'leave';
    if (Math.abs(ds) > H * 3 && m !== 'foot') { this.x = W * .7; this.y = out; this.vx = this.vy = 0; this.spot = null; } /* the page has leapt: it comes in from above */
    if (m !== was) {
      this.mode = m; this.grip = null; this.spot = null; this.calmed = false; this.rest = 0; this.over1 = false; document.documentElement.classList.remove('hold'); const f = m === 'foot';
      if (m === 'box') { this.x = box.left + box.width * .5; this.y = calm ? box.bottom - S : out; this.vx = 0; this.vy = 260; this.av.set(1.6, 1.2, -.6); this.fell = t; } if (f) { this.x = NaN; this.av.set(2.6, 1.4, -.5); this.fell = t; } el.classList.toggle('end', f); el.tabIndex = f ? 0 : -1; el.style.pointerEvents = f ? 'auto' : 'none';
      if (f) { el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Back to top'); } else { el.setAttribute('aria-hidden', 'true'); el.removeAttribute('aria-label'); if (document.activeElement === el) el.blur(); }
    }
    /* in front of the page only inside the section and in the footer; it changes sides where nobody sees it */
    if (m === 'inside' || m === 'foot' || m === 'box') this.front(true); else if (m === 'roam' || this.y < out * .9) this.front(false);
    const g = this.grip; let gx = this.x, gy = this.y, K = 5, D = 4.5, Z = 1.05, settled = 0;
    if (m === 'roam') {
      if (Math.abs(ds) > .5) { this.rest = Math.min(this.rest, 0); this.calmed = false; } else this.rest += dt;
      if (!this.calmed && this.rest > (this.spot ? .3 : .05) && !g) { this.calmed = true; this.looks = 0; this.due = t + 1; this.search(W, H); } else if (this.calmed && !g && this.looks < 3 && t > this.due) { this.looks++; this.due = t + 1; this.search(W, H, true); } /* headings and cards still come in for a moment: it looks again, and moves only when its place has been taken */
      if (this.spot) { gx = this.spot[0] + (Math.sin(t * .37) + .45 * Math.sin(t * .83 + 2)) * S * .045; gy = this.spot[1] + (Math.sin(t * .51 + 1) + .4 * Math.sin(t * 1.07 + 4)) * S * .04; Z *= this.want; } else { K = 0; D = 2; }
    } else if (m === 'inside') { /* in the middle; when the section has gone by, it lies in the gap under it and goes up with the page */
      const next = document.querySelector('.fly')?.nextElementSibling, gap = next ? parseFloat(getComputedStyle(next).paddingTop) || 0 : 0; gx = W / 2; gy = Math.min(H / 2, fly.bottom + gap * .5); K = 26; D = 10; const v = stage.veil || 0; if (v >= 1) { this.x = gx; this.y = gy; this.vx = this.vy = 0; }
    } else if (m === 'box') { const a = t - this.fell, far = Math.max(0, box.width / 2 - S * .8); gx = box.left + box.width / 2 + Math.sin(Math.max(0, a - 2.5) * .24) * far * .8; gy = Math.min(box.bottom - S * (.60 + .10 * Math.sin(a * .5)), H - S * .4); K = 7; D = 4.2; if (ds) this.y -= ds;
    } else if (m === 'leave') { gy = out * 1.25; K = 5; D = 3.6; } else {
      const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')), at = hey.top + hey.height * (small ? .3 : .45), links = document.querySelector(small ? '.fc .lg' : '.ft .cta')?.getBoundingClientRect(), left = Math.max(0, document.documentElement.scrollHeight - H - y);
      const ftop = document.querySelector('.ft').getBoundingClientRect().top; gx = W - pad - S * .36 - (small ? 14 : clamp(W * .02, 16, 40)); gy = at < S * .62 && links ? (small ? links.top + links.height / 2 : Math.max(S * .5, links.top - S * .5)) : Math.min(at, H - S * .5 - (small ? 84 : 20)); if (!small) gy = Math.min(gy, Math.max(S * .5, at - left * .5)); Z = !small && links ? clamp((links.top - gy) / (S * .5) * .88, .5, 1) : 1;
      if (this.x !== this.x) { this.x = gx + S * .10; this.y = calm ? gy : ftop - S * .6; this.vx = 0; this.vy = 120; } gy += Math.sin(t * .8) * S * .02 - this.hot * S * .05; const k = soft(.5, 2.2, t - this.fell); K = mix(9, 30, k); D = mix(5, 9, k); settled = Math.hypot(this.x - gx, this.y - gy) < S * .45 && (at < H * .7 || left < 8) ? 1 : 0;
    }
    /* moving: one spring, small steps; in the hand a stiff one */
    if (g) { gx = this.ptr[0] + g.dx; gy = this.ptr[1] + g.dy; K = 320; D = 30; }
    if (!g && (m === 'roam' || m === 'leave') && ds) { const c = clamp(ds, -90, 90); this.y -= c * (m === 'leave' ? .5 : .16); this.av.x += c * .0022; this.av.y += c * .0008; } /* the page takes it along a little and makes it roll */
    { const h = stage.hit; if ((m === 'roam' || m === 'box') && !g) { const w = m === 'box' ? .35 : 1; this.vx += clamp(h[0] * w, -500, 500); this.vy += clamp(h[1] * w, -500, 500); } h[0] = h[1] = 0; }
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.vx += ((gx - this.x) * K - this.vx * D) * h; this.vy += ((gy - this.y) * K - this.vy * D) * h; this.x += this.vx * h; this.y += this.vy * h; }
    if (calm && !g) { this.x = gx; this.y = gy; } if (m === 'roam' && !this.spot) { this.x = clamp(this.x, S * .2, W - S * .2); this.y = clamp(this.y, out, H - S * .2); }
    this.size += (Z - this.size) * go(m === 'roam' ? 1.8 : 4);
    /* turning: a heavy thing that keeps its swing and comes down to a calm roll */
    this.hot += ((this.over1 && !g ? 1 : 0) - this.hot) * go(7); this.pop = Math.max(0, this.pop - dt * 2.2); const r = go(g ? 2 : .85); if (g) { this.av.x += clamp(this.vy * .003, -4, 4) * r; this.av.y += clamp(this.vx * .003, -4, 4) * r; }
    this.av.x += (.07 + .05 * Math.sin(t * .23) - this.av.x) * r; this.av.y += (.20 + .06 * Math.sin(t * .31 + 2) - this.av.y) * r; this.av.z += (.05 * Math.sin(t * .19 + 4) - this.av.z) * r; const l = Math.min(this.av.length(), 12); if (l && !calm) this.turn.premultiply(this.dq.setFromAxisAngle(this.ax.copy(this.av).normalize(), l * dt)).normalize();
    /* the ice becomes the arrow, and the arrow lights up */
    const f = m === 'foot'; if (f) this.turn.slerp(this.dq.setFromAxisAngle(this.ax.set(.1, 1, .08).normalize(), Math.sin(t * .5) * mix(.42, .10, this.hot)), go(mix(2.2, 6, this.hot)));
    if (f && settled) this.turned = true; if (!f) this.turned = false; this.bow = calm ? +(f && !!this.bent) : clamp(this.bow + (f && this.turned && this.bent ? dt / 1.3 : m === 'leave' ? -dt / .7 : f ? 0 : -dt / .5)); const lit = U.lit.value = soft(0, 1, this.bow);
    this.burn = clamp(this.burn + (f && lit > .9 ? dt / 1.4 : -dt / .4)); const lamp = Math.round(soft(0, .8, this.burn) * (.92 + .08 * this.hot) * 100) / 100; U.lamp.value = lamp; if (lamp !== this.lamp) { this.lamp = lamp; el.style.setProperty('--lamp', lamp); el.classList.toggle('lamp', lamp > 0); }
    if (lamp > 0 || stage.lamp) { stage.lamp = lamp > 0 ? { x: this.x, y: this.y, k: lamp } : null; const q = document.querySelector('.ft .glow'); if (q) { const b = q.parentElement.getBoundingClientRect(); q.style.transform = `translate3d(${(this.x - b.left).toFixed(1)}px,${(this.y - b.top).toFixed(1)}px,0)`; q.style.opacity = lamp; } }
    /* to the screen */
    const big = this.size * (1 + Math.sin(this.pop * Math.PI) * .05) * (1 - .30 * lit), veil1 = m === 'inside' ? stage.veil || 0 : 0; this.mesh.quaternion.copy(this.turn); this.mesh.scale.setScalar(big / this.size); this.mesh.position.y = .27 * lit;
    stage.stone = { x: this.x, y: this.y, unit: S * this.size / 2.64, q: this.mesh.quaternion, on: m !== 'foot', front: this.isFront, over: this.over1, grip: !!g, seen: 1, t };
    if (veil1 !== this.veiled) { this.veiled = veil1; el.style.opacity = veil1 ? 1 - veil1 : ''; } el.style.transform = `translate3d(${(this.x - S / 2).toFixed(2)}px,${(this.y - S / 2).toFixed(2)}px,0) scale(${this.size.toFixed(4)})`;
    /* the footer is lower than the window: the stone comes out from behind its upper edge and never lies over the page above it (1 Jan 2027 08:38) */
    { if (m === 'foot') this.cut = true; else if (m !== 'leave' || !this.isFront) this.cut = false; const q = this.cut && document.querySelector('.ft'), c = q ? `inset(${((q.getBoundingClientRect().top - this.y) / this.size + S / 2).toFixed(1)}px -100% -100% -100%)` : ''; if (c !== this.clip) { this.clip = c; el.style.clipPath = c; } }
    if (veil1 >= 1 || this.y < out * .98 && !this.force) return false;
    { const a = this.ax.set(0, 1, 0).applyQuaternion(this.turn), w = Math.atan2(-a.x, a.y), sway = Math.sin(w * 2) * .5; this.shade.style.transform = `translate3d(${(S * (.05 + sway * .07)).toFixed(1)}px,${(S * (.15 - .04 * Math.abs(a.z))).toFixed(1)}px,0) rotate(${(-.62 + sway * .35).toFixed(3)}rad) scale(${(.96 + .06 * Math.abs(a.z)).toFixed(3)},${(1 - .10 * Math.abs(a.z)).toFixed(3)})`; this.shade.style.opacity = ((1 - lit) * (1 - lamp * .8)).toFixed(3); } /* no warm light beside it: 1 Jan 2027 06:57 */
    /* what it bends: behind the page there is only the ground, one even colour, drawn once; in front of it the page itself */
    const p = this.at0, un = S * this.size / 2.64;
    if (!this.isFront) { if (!p) { this.at0 = [0, 0, 0, 0, 1]; const c = this.pane.g, b = getComputedStyle(document.body).backgroundColor; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = /,\s*0\)$/.test(b) ? '#fff' : b; c.fillRect(0, 0, this.pane.c.width, this.pane.c.height); this.map.needsUpdate = true; } U.off.value.set(0, 0); }
    else { if (!p || Math.abs(y - p[3]) > .5 || Math.hypot(this.x - p[0], this.y - p[1]) > S * .10 || t - p[2] > .2 || Math.abs(this.size / p[4] - 1) > .03) { this.at0 = [this.x, this.y, t, y, this.size]; this.pane.wait = .5; this.pane.far = S * 1.5; this.pane.draw(this.x, this.y, S * this.size * SPAN, t); this.map.needsUpdate = true; } const o = this.at0; U.off.value.set((this.x - o[0]) / un, (o[1] - this.y) / un); }
  }
}
