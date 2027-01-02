/* The sheet between two pages is water: it rises over the old page with a soft moving surface, and then clears from the middle in rings.
   One small canvas at half size, drawn only during a page change. Without WebGL the sheet simply fades. */
import { gpu } from './gpu.js';
const VS = 'attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FS = `precision highp float; varying vec2 v; uniform float asp, t, up, open; uniform vec3 ink;
void main() {
  float x = v.x * asp, h = mix(-.10, 1.24, up), s = .030 * sin(x * 3.4 + t * 2.1) + .017 * sin(x * 7.3 - t * 2.9) + .008 * sin(x * 13. + t * 3.7);
  float a = 1. - smoothstep(h + s - .16, h + s + .01, v.y), line = exp(-(v.y - h - s + .10) * (v.y - h - s + .10) / .0012) * step(up, .999);
  vec2 q = (v - .5) * vec2(asp, 1.); float d = length(q) / (.5 * length(vec2(asp, 1.))), g = atan(q.y, q.x), r = mix(-.30, 1.46, open);
  float e = d - r + (.020 * sin(g * 3. + t * 1.3) + .014 * sin(g * 5. - t * 1.9) + .007 * sin(g * 9. + t * 2.6)) * smoothstep(.06, .5, d);
  float ring = sin(e * 34.), near = exp(-e * e * 14.) * step(.0001, open);
  float left = smoothstep(-.20, .10, e) + .16 * near * max(ring, 0.) * step(e, 0.);
  float calm = sin(x * 5. + sin(v.y * 7. + t * .9) * 1.4 + t * .7) * sin(v.y * 8. + sin(x * 4. - t * .8) * 1.3);
  vec3 c = ink + calm * .010 + line * .035 + ring * near * .045 * smoothstep(-.1, .1, e);
  a = clamp(a * mix(1., left, step(.0001, open)), 0., 1.); gl_FragColor = vec4(clamp(c, 0., 1.) * a, a);
}`;
export const veil = (host) => {
  const c = document.createElement('canvas'), g = gpu && c.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); c.className = 'wet'; host.prepend(c); let U = null, up = 0, open = 0;
  const make = () => {
    const pr = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const p = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
    return Object.fromEntries(['asp', 't', 'up', 'open', 'ink'].map((n) => [n, g.getUniformLocation(pr, n)]));
  };
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); U = null; });
  const draw = () => {
    if (!g || g.isContextLost() || !(U ||= make())) { c.style.background = 'var(--sheet)'; c.style.opacity = Math.min(up, 1 - open); return; } c.style.background = c.style.opacity = '';
    g.uniform1f(U.t, performance.now() / 1000 % 1000); g.uniform1f(U.up, up); g.uniform1f(U.open, open); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  return {
    start(rgb) { up = open = 0; const w = Math.round(innerWidth / 2), h = Math.round(innerHeight / 2); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (g && !g.isContextLost() && (U ||= make())) { g.viewport(0, 0, w, h); g.uniform1f(U.asp, w / h); g.uniform3f(U.ink, ...rgb.map((v) => v / 255)); } draw(); },
    tint(rgb) { if (g && U) g.uniform3f(U.ink, ...rgb.map((v) => v / 255)); draw(); },
    rise(k) { up = k; draw(); }, still: draw, clear(k) { up = 1; open = k; draw(); },
  };
};
