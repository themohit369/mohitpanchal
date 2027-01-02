/* A ribbon of liquid northern light that trails the mouse over the whole page, pictures included.
   Two small textures hold where the liquid is and how it flows; a last pass draws its bright edges
   in shades of the blue of the site. Mouse only. It stops working when the mouse has rested. */
import { gpu } from './gpu.js';
const VERT = `#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
/* xy: flow, z: how much liquid, w: which colour. The way the mouse took in the last second is laid out as a ribbon:
   thin at the mouse, wide in the middle, thin at the end; it is bent a little, so it never looks like a drawn line. */
const N = 18, LIFE = 1.05;
const FLOW = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec3 way[${N}];uniform vec2 mv,px;uniform float asp,dt,t,on;
void main(){vec2 v=texture(s,u).xy;vec4 c=texture(s,u-v*dt*vec2(1./asp,1.));
vec4 L=texture(s,u-vec2(px.x,0.)),R=texture(s,u+vec2(px.x,0.)),D=texture(s,u-vec2(0.,px.y)),U=texture(s,u+vec2(0.,px.y));
c.xy=mix(c.xy,(L.xy+R.xy+D.xy+U.xy)*.25,.18);vec2 g=vec2(R.z-L.z,U.z-D.z),q=vec2(u.x*asp,u.y);
vec2 w=vec2(sin(q.y*11.+t*.9)+sin(q.x*7.-t*.6),cos(q.x*9.-t*.8)+sin(q.y*6.+t*.5));
c.xy+=(vec2(-g.y,g.x)*.8+w*.09*c.z+vec2(0.,.05)*c.z)*dt*4.;c.xy*=exp(-dt*1.6);c.z=max(0.,c.z*exp(-dt*3.4)-dt*.1);
vec2 z=q+w*.011+vec2(sin(q.y*17.-t*1.5),cos(q.x*15.+t*1.2))*.009;float k=0.,m=0.;
for(int i=0;i<${N - 1};i++){vec2 A=way[i].xy,d=way[i+1].xy-A,e=z-A;float f=clamp(dot(e,d)/max(dot(d,d),1e-7),0.,1.),r=mix(way[i].z,way[i+1].z,f),l=length(e-d*f)/max(r,1e-4);float n=exp(-l*l);if(n>k){k=n;m=(float(i)+f)/${N - 1}.;}}
k*=on;c.xy+=mv*k*(1.-m)*dt*9.;c.w=mix(c.w,t*.09-m*.32,smoothstep(.05,.5,k));c.z=max(c.z,k);o=c;}`;
const SHOW = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 px;uniform float t;
vec3 aur(float h){vec3 a=vec3(.13,.29,1.),b=vec3(.35,.51,1.),c=vec3(.72,.80,1.),d=vec3(.20,.36,1.);h=fract(h)*4.;return h<1.?mix(a,b,h):h<2.?mix(b,d,(h-1.)*.75):h<3.?mix(mix(b,d,.75),c,h-2.):mix(c,a,h-3.);}
float I(vec2 p){return texture(s,p).z;}
void main(){vec4 c=texture(s,u);float h=c.z;if(h<.004){o=vec4(0.);return;}
vec2 g=vec2(I(u+vec2(px.x,0.))-I(u-vec2(px.x,0.)),I(u+vec2(0.,px.y))-I(u-vec2(0.,px.y)));float e=length(g);
vec3 n=normalize(vec3(-g*7.,1.));float rim=smoothstep(.02,.75,1.-n.z);
float line=exp(-pow((h-.30)/(.018+e*.42),2.))*smoothstep(.012,.07,e),in2=exp(-pow((h-.72)/(.02+e*.30),2.))*smoothstep(.02,.09,e)*.6;
float gap=.5+.5*sin(u.x*9.+u.y*13.+c.w*22.);line*=.25+.75*gap*gap;in2*=.3+.7*(1.-gap);float spec=pow(max(dot(n,normalize(vec3(-.55,.62,.56))),0.),16.)*smoothstep(.03,.16,e);
vec3 k=aur(c.w+u.x*.45+n.x*.16+h*.12),k2=aur(c.w+u.x*.45+.3-n.y*.2);
float body=smoothstep(.02,.9,h)*.10,al=clamp(body+rim*.20*smoothstep(0.,.3,h)+line*.36+in2*.24,0.,.6);
vec3 col=mix(mix(k,k2,clamp(line,0.,1.)*.55),vec3(1.),clamp(spec*.85,0.,1.));al=max(al,spec*.5)*smoothstep(0.,.07,h);o=vec4(col*al,al);}`;

let cv, g, flow, show, tex, at = 0, W = 0, H = 0, mx = 0, my = 0, hx = null, hy = 0, rest = 9, clear = true, past = [];
const way = new Float32Array(N * 3);

const program = (frag, names) => {
  const p = g.createProgram(); [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, frag]].forEach(([k, src]) => { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); });
  g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('aurora: ' + g.getProgramInfoLog(p));
  return Object.assign(Object.fromEntries(names.map((n) => [n, g.getUniformLocation(p, n)])), { prog: p });
};
const sheet = (w, h) => {
  const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null);
  [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
  g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return { t, f };
};
const fit = () => {
  if (!g || g.isContextLost()) return; const q = Math.min(1, 1500 / innerWidth); cv.width = Math.max(2, Math.round(innerWidth * q)); cv.height = Math.max(2, Math.round(innerHeight * q));
  tex?.forEach((x) => { g.deleteTexture(x.t); g.deleteFramebuffer(x.f); }); H = 256; W = Math.min(720, Math.max(2, Math.round(H * innerWidth / Math.max(1, innerHeight)))); tex = [sheet(W, H), sheet(W, H)]; at = 0; clear = true;
};
const setup = () => {
  g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
  flow = program(FLOW, ['way', 'mv', 'px', 'asp', 'dt', 't', 'on']); show = program(SHOW, ['px']);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); tex = null; fit();
};

export function start() {
  if (!gpu) return;
  cv = document.createElement('canvas'); cv.id = 'aur'; cv.setAttribute('aria-hidden', 'true');
  g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) return;
  try { setup(); } catch (e) { console.warn(e.message); g = null; return; }
  document.body.append(cv); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150); });
  cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { try { setup(); } catch { g = null; } });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerHeight; my = 1 - e.clientY / innerHeight; if (hx === null) { hx = mx; hy = my; } rest = 0; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { hx = null; past = []; });
}
/** Called by the page's one loop. */
export function draw(dt, t) {
  if (!g || g.isContextLost()) return;
  rest += dt; if (rest > 5) { if (!clear) { fit(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.clear(g.COLOR_BUFFER_BIT); } return; }
  clear = false; t %= 1000; const away = hx === null, ox = away ? mx : hx, oy = away ? my : hy; let on = 0, vx = 0, vy = 0;
  if (!away) { /* the head is pulled to the mouse like by a magnet */
    const k = 1 - Math.exp(-dt * 11); hx += (mx - hx) * k; hy += (my - hy) * k; vx = (hx - ox) / dt; vy = (hy - oy) / dt;
    const v = Math.hypot(vx, vy), m = v > 2.2 ? 2.2 / v : 1; vx *= m * .16; vy *= m * .16;
    past.unshift([hx, hy, 0]); past.forEach((p, i) => { if (i) p[2] += dt; }); while (past.length > 2 && past[past.length - 2][2] > LIFE) past.pop();
    let j = 0, len = 0; for (let i = 0; i < N; i++) {
      const f = i / (N - 1), age = f * LIFE; while (j < past.length - 2 && past[j + 1][2] < age) j++;
      const p = past[j], q = past[j + 1] || p, e = q[2] > p[2] ? Math.min(1, Math.max(0, (age - p[2]) / (q[2] - p[2]))) : 0, x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e;
      if (i) len += Math.hypot(x - way[i * 3 - 3], y - way[i * 3 - 2]);
      way[i * 3] = x; way[i * 3 + 1] = y; way[i * 3 + 2] = .006 + .086 * Math.sin(Math.PI * f ** .85) ** 1.7 * (1 + .3 * Math.sin(i * 1.15 - t * 2.1));
    }
    const full = Math.min(1, len / .55); on = Math.min(1, len / .06); for (let i = 0; i < N; i++) way[i * 3 + 2] *= .25 + .75 * full;
  }
  const a = tex[at], b = tex[1 - at];
  g.viewport(0, 0, W, H); g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.useProgram(flow.prog); g.bindTexture(g.TEXTURE_2D, a.t);
  g.uniform3fv(flow.way, way); g.uniform2f(flow.mv, vx, vy); g.uniform2f(flow.px, 1 / W, 1 / H);
  g.uniform1f(flow.asp, innerWidth / innerHeight); g.uniform1f(flow.dt, Math.min(dt, .034)); g.uniform1f(flow.t, t); g.uniform1f(flow.on, on); g.drawArrays(g.TRIANGLES, 0, 3);
  g.viewport(0, 0, cv.width, cv.height); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(show.prog); g.bindTexture(g.TEXTURE_2D, b.t); g.uniform2f(show.px, 1 / W, 1 / H); g.drawArrays(g.TRIANGLES, 0, 3); at = 1 - at;
}
