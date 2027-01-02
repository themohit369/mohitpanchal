/* The page as a sheet of clear water. Left alone, the stone slips into it: the page winds up round it, a ring runs out (rock.js says how much of each).
   Drawn only while that happens; it lies under the stone. */
import { T, View, touch } from './gl.js';
import { Pane } from './pane.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export class Water extends View {
  constructor() {
    const c = document.createElement('canvas'); c.id = 'water'; c.setAttribute('aria-hidden', 'true'); document.body.append(c); super(c, 30); this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.due = 0; this.wave = null;
    this.pane = new Pane(touch ? 512 : 1024); this.map = new T.CanvasTexture(this.pane.c); this.map.generateMipmaps = false; this.map.minFilter = T.LinearFilter; const v = (value) => ({ value });
    const sw = this.sheetU = { page: v(this.map), day: v(1), size: v(new T.Vector2(1, 1)), mid: v(new T.Vector2()), R: v(300), wind: v(0), pull: v(0), ring: v(new T.Vector2()), now: v(0), span: v(1) };
    this.sheet = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: sw, side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'uniform vec2 size, mid; uniform float R; varying vec2 q; void main() { q = position.xy * 1.6; vec2 p = mid + position.xy * R * 1.6; gl_Position = vec4(p / size * 2. - 1., 0., 1.); gl_Position.y *= -1.; }', fragmentShader: `uniform sampler2D page; uniform float R, wind, pull, now, day, span; uniform vec2 size, mid, ring; varying vec2 q;
      float lift(vec2 p) { float l = length(p), a = atan(p.y, p.x), s = a + 2.6 * log(l + .10) + now * 3.4; float fold = sin(s * 2.) + .45 * sin(s * 3. + 1.7 + sin(a - now)) + .22 * sin(s * 5. - now * 2.); float body = exp(-l * l * 2.6) * smoothstep(.0, .22, l); float e = (l - ring.x) / (.05 + ring.x * .07);
        return wind * fold * body * .040 - pull * .30 * exp(-l * l * 7.) + ring.y * .055 * (exp(-e * e) - .55 * exp(-pow(e + 1.9, 2.)) + .25 * exp(-pow(e + 3.6, 2.))); }
      vec3 see(vec2 p) { vec2 w = mid + p * R - size * .5; return texture2D(page, clamp(vec2(w.x, -w.y) / span + .5, .002, .998)).rgb; }
      void main() { float l = length(q); if (l > 1.55) discard; const float e = .006; float h = lift(q); vec2 g = vec2(lift(q + vec2(e, 0.)) - h, lift(q + vec2(0., e)) - h) / e; float tw = (wind * 1.5 + pull * 1.2) * exp(-l * l * 3.2), c = cos(tw), s = sin(tw); vec2 p = mat2(c, s, -s, c) * q * (1. + pull * .5 * exp(-l * l * 4.)), o = g * .16;
        vec3 col = vec3(see(p + o * .82).r, see(p + o).g, see(p + o * 1.18).b); vec3 n = normalize(vec3(-g * 1.5, 1.)); float li = dot(n, normalize(vec3(-.5, -.62, .60))) - .60, hi = pow(max(dot(reflect(vec3(0., 0., -1.), n), normalize(vec3(-.42, -.62, .66))), 0.), 26.);
        float st = clamp(length(g), 0., 1.6); col *= 1. + min(li, 0.) * mix(vec3(.8), vec3(.30, .27, .22), day); col += max(li, 0.) * mix(.20, .10, day) + hi * .55 * smoothstep(.05, .35, st); vec3 prism = .5 + .5 * cos(6.2832 * (st * 1.1 + l * .6 + vec3(0., .33, .67))); col = mix(col, col * mix(vec3(1.), prism, .30) + .05, smoothstep(.12, .7, st) * smoothstep(1.5, .8, st) * .10); /* light parts in it as it does in the stone */
        float al = clamp(max(smoothstep(.015, .11, length(g)), smoothstep(.02, .10, abs(tw) * l + pull * exp(-l * l * 4.) * l)), 0., 1.) * smoothstep(1.55, 1.15, l); gl_FragColor = vec4(min(col, 1.), al); }` })); this.sheet.frustumCulled = false; this.sheet.renderOrder = -2; this.scene.add(this.sheet);
    this.fit();
  }
  get seen() { return !!this.wave || this.dirty; } set seen(v) { /* only while the page moves */ }
  dispose() { /* it stays with the stone */ }
  /** { x, y, R (px), wind, pull, ring, high } or null when the page is still. */
  stir(o) { this.wave = o; }
  update(dt, t) {
    const W = this.w, H = this.h, o0 = this.wave; if (!o0) { this.dirty = false; this.sheet.visible = false; this.patch = this.old = null; return; }
      const s = this.sheetU, R = o0.R * 1.6, b = [clamp(o0.x - R, 0, W), clamp(o0.y - R, 0, H), clamp(o0.x + R, 0, W), clamp(o0.y + R, 0, H)], o = this.old || b; s.size.value.set(W, H); s.mid.value.set(o0.x, o0.y); s.R.value = o0.R; s.wind.value = o0.wind; s.pull.value = o0.pull; s.ring.value.set(o0.ring, o0.high); s.now.value = t % 1000; s.span.value = Math.max(W, H) * 1.06;
      this.sheet.visible = true; this.dirty = true; this.old = b; const m = [Math.min(b[0], o[0]), Math.min(b[1], o[1]), Math.max(b[2], o[2]), Math.max(b[3], o[3])]; this.patch = m[2] - m[0] > 2 && m[3] - m[1] > 2 ? [m[0], m[1], m[2] - m[0], m[3] - m[1]] : [0, 0, 2, 2]; 
    if (t > this.due || t < this.due - 1) { this.due = t + .07; const span = Math.max(W, H) * 1.06, bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g); this.pane.far = span; this.pane.draw(W / 2, H / 2, span, t); this.map.needsUpdate = true; s.day.value = bg && (+bg[0] + +bg[1] + +bg[2]) / 765 < .4 && +(bg[3] ?? 1) > .5 ? 0 : 1; }
  }
}
