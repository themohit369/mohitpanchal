/* The glass of the 404 page. Every pixel follows a ray of light: into the glass, through it and out again, with red, green and blue bent a little differently.
   crystal(): a clear block with coloured plates under its faces. four(): the thick glass 4. Colours are display colours, nothing is lit by the scene. */
import { T } from './gl.js';

/* the photo studio around the glass: bright ceiling with a window, a tall lamp at the left, darker sides that draw the edges */
export const STUDIO = `
vec3 studio(vec3 d) {
  vec3 c = mix(vec3(.42, .42, .45), vec3(.93, .94, .97), smoothstep(-.75, .65, d.y));
  c = mix(c, vec3(.16, .16, .19), .8 * smoothstep(.45, .98, abs(d.x)) * (1. - smoothstep(.1, .7, d.y)));
  vec2 w = d.xz / max(d.y, .05); float box = smoothstep(.95, .8, abs(w.x + .35)) * smoothstep(1.0, .85, abs(w.y - .75)) * step(.05, d.y);
  box *= 1. - .85 * smoothstep(.03, .015, abs(w.x + .35)); c += box * .95;
  float az = atan(d.x, d.z); c += .9 * smoothstep(.16, .08, abs(az + 1.0)) * smoothstep(.62, .45, abs(d.y - .05)); c += .45 * smoothstep(.07, .02, abs(az - 1.15)) * smoothstep(.6, .4, abs(d.y));
  return c;
}
vec3 knee(vec3 c) { vec3 o = max(c - .72, 0.); return min(c, .72) + .28 * (1. - exp(-o / .28)); }
`;
const HALF = .4925, ROUND = .12, PLATE = .35, SIZE = .35;

/** A block whose round edges get most of the corners of the mesh. */
export function block() {
  const n = 5, h = HALF - ROUND, at = Array.from({ length: n * 2 + 2 }, (_, i) => (i <= n ? -(h + ROUND * Math.tan((n - i) / n * Math.PI / 4)) : h + ROUND * Math.tan((i - n - 1) / n * Math.PI / 4)));
  const g = new T.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), put = (x) => at[Math.round((x + .5) * (n * 2 + 1))], hold = (x) => Math.max(-h, Math.min(h, x));
  for (let i = 0; i < p.count; i++) { v.set(put(p.getX(i)), put(p.getY(i)), put(p.getZ(i))); c.set(hold(v.x), hold(v.y), hold(v.z)); v.sub(c).normalize().multiplyScalar(ROUND).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeBoundingSphere(); return g;
}

/** faces: colour (or null) under the faces +x, -x, +y, -y, +z, -z. */
export const crystal = (faces) => new T.ShaderMaterial({
  uniforms: { plate: { value: faces.map((c) => new T.Vector4(...(c || [0, 0, 0]), c ? 1 : 0)) } },
  vertexShader: `varying vec3 P, O; void main() { P = position; O = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 P, O; uniform mat4 modelMatrix; uniform vec4 plate[6]; mat3 W;
${STUDIO}
vec4 cut(vec3 p, vec3 r, int k) { /* where the ray meets plate k: u, v, distance, cover */
  int a = k / 2; float s = k % 2 == 0 ? 1. : -1., t = (s * float(${PLATE}) - p[a]) / r[a]; vec3 q = p + r * t; vec2 u = a == 0 ? q.yz : a == 1 ? q.zx : q.xy, e = abs(u) - float(${SIZE}) + .1;
  float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .1; return vec4(d, dot(u, vec2(.5, 1.)), t, t > .001 ? smoothstep(.006, -.006, d) * plate[k].a : 0.);
}
vec3 paint(int k, vec4 h, vec3 r) { /* a plate of satin foil: deep colour, a soft sheen, light gathering along its rim */
  vec3 c = plate[k].rgb, n = vec3(0.); n[k / 2] = k % 2 == 0 ? 1. : -1.; vec3 l = studio(W * reflect(r, n)); float g = dot(l, vec3(.3, .5, .2)), rim = smoothstep(-.11, 0., h.x);
  float y = (W * n).y; c *= .90 + .12 * y + .16 * g + .5 * h.y; return c + (vec3(1.) - c) * (.10 * max(h.y, 0.) + .06 * g + .42 * rim * rim);
}
vec3 trace(vec3 p, vec3 r) { /* up to three walls: the light is thrown back inside until it leaves or meets a plate */
  vec3 T = vec3(1.), sum = vec3(0.), halo = vec3(0.); float near = 0.;
  for (int j = 0; j < 3; j++) {
    float t1 = 9.; int k1 = -1; vec4 h1 = vec4(0.);
    for (int k = 0; k < 6; k++) { if (plate[k].a < .5) continue; vec4 h = cut(p, r, k); if (h.z < .001) continue; float g = exp(-max(h.x, 0.) * 15.) * .42; if (j == 0 && g > near) { near = g; halo = plate[k].rgb; } if (h.w > .01 && h.z < t1) { t1 = h.z; k1 = k; h1 = h; } }
    vec3 b = (sign(r) * float(${HALF}) - p) / r; float t = min(b.x, min(b.y, b.z)); if (t1 > t) k1 = -1;
    if (k1 >= 0) { sum += T * h1.w * paint(k1, h1, r); T *= 1. - h1.w; if (h1.w > .98) break; }
    vec3 n = vec3(0.); int a = t == b.x ? 0 : t == b.y ? 1 : 2; n[a] = -sign(r[a]); T *= exp(-t * vec3(.12, .10, .07)); p += r * t; float c = abs(r[a]);
    if (c > .73 && plate[a * 2 + (r[a] > 0. ? 0 : 1)].a > .5 || j == 2) { sum += T * mix(studio(W * r), vec3(1.), .35); break; }
    r = reflect(r, n); p += r * .002; T *= .96;
  }
  return mix(sum, halo + (1. - halo) * .25, near * (1. - step(.98, 1. - min(T.x, 1.))));
}
void main() {
  W = mat3(modelMatrix); W /= length(W[0]); float h = float(${HALF - ROUND}); vec3 n = normalize(P - clamp(P, -h, h)), v = normalize(P - O); float f = clamp(1. + dot(v, n), 0., 1.); f = .045 + .955 * f * f * f * f * f;
  vec3 c = vec3(trace(P, refract(v, n, 1. / 1.44)).r, trace(P, refract(v, n, 1. / 1.47)).g, trace(P, refract(v, n, 1. / 1.50)).b);
  vec3 m = normalize(n + .2 * (P - n * dot(P, n))), s = studio(W * reflect(v, m)); float close = 0.; for (int k = 0; k < 6; k++) if (plate[k].a < .5) { vec3 e = vec3(0.); e[k / 2] = k % 2 == 0 ? 1. : -1.; close = max(close, smoothstep(.35, .95, dot(n, e))); }
  c = mix(c, s, f * .8) + max(s - 1., 0.) * .26; c *= 1. - .34 * close; gl_FragColor = vec4(knee(c), 1.);
}` });

/** The 4: three round bars grown together, 1.44 high. tint: how much red, green and blue the glass swallows on the way through, so thick parts are deeper in colour. */
export const four = (tint) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, premultipliedAlpha: true,
  uniforms: { tint: { value: new T.Vector3(...tint) }, px: { value: .002 } },
  vertexShader: `varying vec3 P, O; void main() { P = position; O = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 P, O; uniform mat4 modelMatrix; uniform float px; uniform vec3 tint; mat3 W;
${STUDIO}
float bar(vec2 p, vec2 a, vec2 b, float w) { vec2 d = b - a; float l = length(d); d /= l; vec2 q = p - (a + b) * .5; q = abs(mat2(d.x, -d.y, d.y, d.x) * q) - vec2(l * .5, w); return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float melt(float a, float b) { float h = max(.05 - abs(a - b), 0.) / .05; return min(a, b) - h * h * .0125; }
float map(vec3 p) {
  vec2 q = p.xy + vec2(.608, .72); float r = .05, d = bar(q, vec2(.23, .36), vec2(.70, 1.375), .07); d = melt(d, bar(q, vec2(.16, .35), vec2(1.06, .35), .062)); d = melt(d, bar(q, vec2(.86, .06), vec2(.86, .78), .07)); d -= r;
  vec2 e = vec2(d + .1, abs(p.z) - .07); return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .1;
}
vec3 nor(vec3 p) { vec2 e = vec2(1., -1.) * .0015; return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
vec3 beyond(vec3 r) { vec3 d = normalize(W * r); return mix(studio(d), vec3(1.), smoothstep(-.12, -.5, d.z)); } /* the page behind it is white */
float inside(inout vec3 p, vec3 r) { float t = .012; for (int i = 0; i < 30; i++) { float d = -map(p + r * t); if (d < .0008) break; t += d; } p += r * t; return t; }
void main() {
  W = mat3(modelMatrix); W /= length(W[0]); vec3 r = normalize(P - O), p = P; float t = 0., near = 9., at = 0.; bool hit = false;
  for (int i = 0; i < 56; i++) { float d = map(P + r * t); if (d < near) { near = d; at = t; } if (d < .0006) { hit = true; break; } t += d; if (t > 1.2) break; }
  float a = hit ? 1. : 1. - smoothstep(0., px, near); if (a < .01) discard; p = P + r * at; vec3 n = nor(p); float f = clamp(1. + dot(r, n), 0., 1.); f = .04 + .96 * f * f * f * f * f;
  vec3 q = refract(r, n, 1. / 1.47); float far = inside(p, q); vec3 m = -nor(p); if (dot(refract(q, m, 1.47), vec3(1.)) == 0.) { q = reflect(q, m); far += inside(p, q); m = -nor(p); }
  vec3 x = refract(q, m, 1.44), y = refract(q, m, 1.47), z = refract(q, m, 1.50); if (dot(x, x) == 0.) x = q; if (dot(y, y) == 0.) y = q; if (dot(z, z) == 0.) z = q;
  vec3 c = vec3(beyond(x).r, beyond(y).g, beyond(z).b) * exp(-far * tint) * 1.16, s = studio(W * reflect(r, n));
  c = mix(c, s, f * .85) + max(s - .9, 0.) * .5; gl_FragColor = vec4(knee(c) * a, a);
}` });
