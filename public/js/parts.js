// The section above About, told by three characters with real physics (cannon-es):
// clarity is a ball of clear glass that magnifies the words, systems are loose pieces of glass, silver, cream and black, each moving by the nature of its material, human intuition is a soft blue body that gives way.
// Together they become one working thing, which leaves with the page. The canvas lies above the words, so the glass can bend them.
import * as C from '../lib/cannon-es.js';
import { T, View, touch, calm } from './gl.js';

const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), soft = (k) => k * k * (3 - 2 * k), TAU = Math.PI * 2;
const WHITE = [.86, .84, .81], BLUE = [.014, .055, .9];
/* What the pieces are made of. m: metal, g: glass (2 = silvered glass), w: weight, give: how readily it is moved */
const MATTER = {
  glass: { c: [.95, .98, 1], duo: [.62, .76, 1, 0], g: 1, w: .6, give: 1.45 },
  silver: { c: [.9, .92, .96], duo: [.95, .98, 1, 0], g: 2, w: .9, give: 1.15 },
  cream: { c: [.92, .888, .838], duo: [...WHITE, 0], w: 1.5, give: .85 },
  black: { c: [.0044, .0044, .0044], duo: [...WHITE, 0], w: 3.4, give: .5 },
  blue: { c: BLUE, duo: [...WHITE, 0], w: 1, give: 1 },
  blue2: { c: [.014, .055, .9], duo: [...WHITE, 0], w: 1, give: 1 },
}, MIX = ['glass', 'cream', 'blue', 'silver', 'black', 'glass', 'blue2', 'silver', 'cream', 'black', 'glass', 'blue', 'silver'];
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; /* linear light */

/* The room as a polished surface sees it: a wide lamp above, a tall one at the left, a thin blue one at the right. */
const ROOM = `float lamp(vec3 r,vec3 l,vec3 x,vec2 s,float e){float d=dot(r,l);if(d<=.01)return 0.;vec3 y=cross(l,x);vec2 q=abs(vec2(dot(r,x),dot(r,y))/d)-s;float o=length(max(q,0.))+min(max(q.x,q.y),0.);return smoothstep(e,-e,o);}
  vec3 lamps(vec3 r,float e){return vec3(1.,.985,.96)*4.2*lamp(r,normalize(vec3(.12,.86,.5)),vec3(1,0,0),vec2(.62,.2),e)+vec3(.93,.96,1.)*2.7*lamp(r,normalize(vec3(-.86,.22,.46)),normalize(vec3(.47,0.,.88)),vec2(.13,.75),e)+vec3(.3,.45,1.)*2.4*lamp(r,normalize(vec3(.94,-.05,.1)),normalize(vec3(.1,0.,-.99)),vec2(.1,.9),e);}
  vec3 room(vec3 r,float e){return mix(vec3(.3,.32,.4),vec3(.62,.65,.74),smoothstep(-.7,.8,r.y))*mix(.35,1.,smoothstep(.75,-.35,r.z))+lamps(r,e);}
  vec3 film(vec3 c){c*=1.12;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
/* Every body shades, colours and mirrors its eight nearest neighbours. */
const LIGHT = `precision highp sampler2D;uniform sampler2D all;uniform sampler2D words;uniform vec2 ww;uniform float on;uniform vec3 eye;varying vec3 P,N;varying vec4 K;flat varying vec4 A,B;${ROOM}
  void main(){vec3 n=normalize(N),w=normalize(eye-P),r=reflect(-w,n),alb=K.rgb,L=normalize(vec3(-.18,.82,.55)),bleed=vec3(0.),mir=vec3(0.);float nv=max(dot(n,w),0.),ao=1.,sh=1.,hit=1e3;
    for(int k=0;k<8;k++){int id=int((k<4?A[k]:B[k-4])+.5);vec4 q=texelFetch(all,ivec2(id,0),0);vec3 c=texelFetch(all,ivec2(id,1),0).rgb,d=q.xyz-P;float R=q.w,l=length(d),f=R*R/max(l*l,R*R);vec3 u=d/max(l,.001);
      float o=clamp((dot(n,u)+.35*f)/(1.+.35*f),0.,1.)*f;ao*=1.-o*.9;bleed+=c*o;
      float b=dot(d,L);if(b>0.){float g=sqrt(max(l*l-b*b,0.));sh*=mix(1.,smoothstep(R*.7,R*1.2+b*.12,g),.9);}
      float t=dot(d,r),h=R*R-(l*l-t*t);if(t>0.&&h>0.){float z=t-sqrt(h);if(z>0.&&z<hit){hit=z;vec3 m=normalize(P+r*z-q.xyz);mir=c*(.1+.95*max(dot(m,L),0.)+.14*(m.y*.5+.5))+room(reflect(r,m),.12)*.055;}}}
    #ifdef JELLY
    /* light goes a little way into the soft body: wide falloff, a glow at the rim, darker where it is pressed in */
    ao*=K.a;float key=pow(max((dot(n,L)+.55)/1.55,0.),1.3);vec3 col=alb*(vec3(1.05)*key*mix(.45,1.,sh)+vec3(.45,.48,.6)*(.7+.3*n.y)*ao+bleed*.25)+vec3(.05,.17,.95)*(.2*pow(1.-nv,1.7)+.1*max(-dot(n,L),0.))*ao;
    float fr=min(.05+.95*pow(1.-nv,5.),.4);vec3 ref=hit<1e2?mir:room(r,.09);col+=ref*fr*mix(1.,ao,.7);
    #else
    float key=max((dot(n,L)+.12)/1.12,0.);vec3 dif=vec3(1.,.985,.96)*1.18*pow(key,1.15)*sh+vec3(.86,.92,1.)*.36*max(dot(n,normalize(vec3(-.86,.22,.46))),0.)*mix(1.,ao,.8)+vec3(.36,.38,.47)*(.68+.32*n.y)*ao+vec3(.12,.2,.75)*.34*pow(max(dot(n,normalize(vec3(.94,-.1,.0))),0.),1.5)*ao;
    float fr=min(.045+.955*pow(1.-nv,5.),.62);vec3 ref=hit<1e2?mir:room(r,.035+min(length(fwidth(r))*.7,.5));if(on>.01&&hit>1e2&&r.z<-.04){vec2 q=(P.xy+r.xy*((P.z+.8)/-r.z))/ww+.5;if(P.z>-.7&&q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)ref*=1.-.96*on*texture2D(words,q).a;}vec3 col=alb*(dif+bleed*.32*mix(.3,1.,key))+ref*fr*mix(1.,ao,.55)*1.15+room(r,.4)*alb*.05*ao;col=mix(col,ref*(.42+1.05*smoothstep(.12,.95,dot(ref,vec3(.333))))*alb*1.5*mix(.5,1.,ao)+alb*(.08+.08*n.y+.13*dif)*mix(.4,1.,ao),K.a*.97);if(on>.01&&hit>1e2){vec2 q=(P.xy+r.xy*1.7)/ww+.5;float t=length(r.xy);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)col*=1.-mix(.5,.9,K.a)*on*smoothstep(.12,.55,t)*texture2D(words,q).a;}
    #endif
    gl_FragColor=vec4(film(col),1.);}`;

/* What is behind a piece of glass: the finished picture so far, over the words and the ground. */
const SEE = `uniform sampler2D back,words;uniform vec2 res;uniform vec4 wb;uniform float on;uniform vec3 eye,ground,ink;varying vec3 P,N;${ROOM}
  vec3 see(vec2 p){vec3 c=ground;vec2 t=(p-wb.xy)/wb.zw+.5;if(t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.)c=mix(c,ink,texture2D(words,t).a*on);vec4 s=texture2D(back,clamp(p/res,.001,.999));return c*(1.-s.a)+s.rgb;}`;
const GLASS = `${SEE}varying vec4 K0,K1;varying float M,Z;
  void main(){vec4 K=mix(K0,K1,smoothstep(-.8,.8,M/max(fwidth(M),1e-4)));vec3 n=normalize(N),w=normalize(eye-P),r=reflect(-w,n);float nv=clamp(dot(n,w),0.,1.),e=1.-nv,sil=K0.a;
    vec2 d=-n.xy*res.y*Z*(.018+.075*e*e);vec3 c=vec3(see(gl_FragCoord.xy+d*.86).r,see(gl_FragCoord.xy+d).g,see(gl_FragCoord.xy+d*1.14).b);
    c*=mix(vec3(1.),pow(K.rgb,vec3(.4545)),.25+.75*smoothstep(.1,.9,e));c*=1.-vec3(.5,.45,.36)*smoothstep(.38,.84,e)*smoothstep(1.,.84,e);
    c+=vec3(1.)*.26*pow(max(dot(n,normalize(vec3(.25,-.8,.45))),0.),5.);
    vec3 m=room(r,.035+min(length(fwidth(r))*.7,.5));m*=.5+.9*smoothstep(.12,.95,dot(m,vec3(.333)));float fr=.035+.965*pow(e,4.);
    c=mix(c,film(m),mix(min(fr,.7),.5+.5*e,sil));c=1.-(1.-c)*(1.-min(film(lamps(r,.05)*.4),vec3(.9)));
    c+=film(lamps(reflect(-w,normalize(vec3(-n.xy,n.z+.25))),.1)*.03)*.3*(1.-sil);gl_FragColor=vec4(c,1.);}`;

/* ---------- the pieces: component, spark, loader, pen handle, knot, twisted ring, drops ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, ball = (x, y, z, r) => Math.hypot(x, y, z) - r;
/** Distance to a flat outline, negative inside. */
const outline = (p) => (x, y) => {
  let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1], k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = Math.min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2); const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * Math.sqrt(d);
};
/** An outline made solid: h is half of its thickness, r how round its edges are. */
const solid = (flat, h, r) => (x, y, z) => { const a = flat(x, y) + r, b = Math.abs(z) - h + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
const rounded = (w, h, r) => (x, y) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
const star = outline(Array.from({ length: 72 }, (_, i) => { const a = i / 72 * TAU, f = (v) => Math.sign(v) * Math.abs(v) ** 2.35 * 1.02; return [f(Math.cos(a)), f(Math.sin(a))]; }));
const KNOT = Array.from({ length: 84 }, (_, i) => { const t = i / 84 * TAU; return [(Math.sin(t) + 2 * Math.sin(2 * t)) * .27, (Math.cos(t) - 2 * Math.cos(2 * t)) * .27, -Math.sin(3 * t) * .3]; });
export const SHAPES = [
  /* f: the solid; two: above 0 where it wears its second colour; hull: balls that stand for it when things collide */
  { f: (() => { const s = solid(rounded(.35, .35, .1), .32, .13); return (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), u = Math.max(a, b) - .57, w = Math.min(a, b); return s((u + w) * .7071, (u - w) * .7071, z); }; })(), hull: [[.58, 0, .38], [-.58, 0, .38], [0, .58, .38], [0, -.58, .38]] },
  { f: solid((x, y) => star(x, y) - .13, .34, .22), hull: [[0, 0, .46], [.72, 0, .24], [-.72, 0, .24], [0, .72, .24], [0, -.72, .24]] },
  { f: (x, y, z) => { const a = Math.atan2(y, x), e = 2.5, b = Math.abs(a) < e ? a : Math.sign(a) * e; return Math.hypot(x - Math.cos(b) * .7, y - Math.sin(b) * .7, z) - .27; }, hull: [0, 1, 2, 3, 4, 5].map((i) => { const a = -2.5 + i; return [Math.cos(a) * .7, Math.sin(a) * .7, .3]; }) },
  { f: (() => { const s = solid(rounded(.34, .34, .1), .34, .1); return (x, y, z) => smin(Math.min(Math.hypot(Math.max(Math.abs(x) - .9, 0), y, z) - .105, ball(Math.abs(x) - .92, y, z, .29)), s(x, y, z), .05); })(), two: (x) => .4 - Math.abs(x), hull: [[0, 0, .4], [.9, 0, .31], [-.9, 0, .31]] },
  { f: (x, y, z) => { let d = 9; for (let i = 0, j = KNOT.length - 1; i < KNOT.length; j = i++) { const a = KNOT[j], b = KNOT[i], ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], wx = x - a[0], wy = y - a[1], wz = z - a[2], k = clamp((wx * ex + wy * ey + wz * ez) / (ex * ex + ey * ey + ez * ez)), px = wx - ex * k, py = wy - ey * k, pz = wz - ez * k; d = Math.min(d, px * px + py * py + pz * pz); } return Math.sqrt(d) - .175; }, hull: [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i * TAU / 6 + .5) * .6, Math.sin(i * TAU / 6 + .5) * .6, .36]) },
  { f: (x, y, z) => { const a = Math.atan2(y, x) * .75, r = Math.hypot(x, y) - .7, c = Math.cos(a), q = Math.sin(a), u = Math.abs(r * c + z * q) - .13, w = Math.abs(z * c - r * q) - .13; return (Math.min(Math.max(u, w), 0) + Math.hypot(Math.max(u, 0), Math.max(w, 0)) - .1) * .85; }, hull: [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i * TAU / 6) * .7, Math.sin(i * TAU / 6) * .7, .28]) },
  { f: (x, y, z) => smin(smin(ball(x + .4, y + .22, z, .5), ball(x - .46, y + .3, z - .08, .36), .32), ball(x - .1, y - .5, z + .05, .4), .32), hull: [[-.4, -.22, .5], [.46, -.3, .36], [.1, .5, .4]] },
];
/** Turns a distance function into a smooth mesh: one point in every cell the surface passes, pulled exactly onto it. */
export function mesh({ f, two }, cell) {
  const nx = Math.ceil(2.6 / cell), nz = Math.ceil(1.6 / cell), X = nx + 1, Z = nz + 1, x0 = -nx * cell / 2, z0 = -nz * cell / 2, v = new Float32Array(X * X * Z), id = new Int32Array(X * X * Z).fill(-1), at = (i, j, k) => i + X * (j + X * k), P = [], N = [], C = [], I = [];
  /* far from the surface one value stands for a whole block */
  const Q = 6, far = Q * cell * 1.15; for (let c = 0; c < Z; c += Q) for (let b = 0; b < X; b += Q) for (let a = 0; a < X; a += Q) { const h = (Q - 1) / 2, m = f(x0 + (a + h) * cell, x0 + (b + h) * cell, z0 + (c + h) * cell), skip = Math.abs(m) > far; for (let k = c; k < Math.min(Z, c + Q); k++) for (let j = b; j < Math.min(X, b + Q); j++) for (let i = a; i < Math.min(X, a + Q); i++) v[at(i, j, k)] = skip ? m : f(x0 + i * cell, x0 + j * cell, z0 + k * cell); }
  for (let k = 0; k < nz; k++) for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) {
    let n = 0, x = 0, y = 0, z = 0, m = 0; const q = []; for (let c = 0; c < 8; c++) { q[c] = v[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (q[c] < 0) m++; } if (!m || m === 8) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const s = q[a], t = q[a | b]; if (s < 0 === t < 0) continue; const w = s / (s - t); x += (a & 1) + (b === 1 ? w : 0); y += (a >> 1 & 1) + (b === 2 ? w : 0); z += (a >> 2) + (b === 4 ? w : 0); n++; }
    let px = x0 + (i + x / n) * cell, py = x0 + (j + y / n) * cell, pz = z0 + (k + z / n) * cell, gx, gy, gz; const e = .012;
    for (let s = 0; s < 4; s++) { gx = f(px + e, py, pz) - f(px - e, py, pz); gy = f(px, py + e, pz) - f(px, py - e, pz); gz = f(px, py, pz + e) - f(px, py, pz - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (s < 3) { const d = clamp(f(px, py, pz), -cell, cell); px -= gx * d; py -= gy * d; pz -= gz * d; } }
    id[at(i, j, k)] = P.length / 3; P.push(px, py, pz); N.push(gx, gy, gz); C.push(two ? two(px, py, pz) : -1);
  }
  const tri = (a, b, c) => { const p = (n, i) => P[n * 3 + i], u = [0, 1, 2].map((i) => p(b, i) - p(a, i)), w = [0, 1, 2].map((i) => p(c, i) - p(a, i)), d = (u[1] * w[2] - u[2] * w[1]) * N[a * 3] + (u[2] * w[0] - u[0] * w[2]) * N[a * 3 + 1] + (u[0] * w[1] - u[1] * w[0]) * N[a * 3 + 2]; d < 0 ? I.push(a, c, b) : I.push(a, b, c); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < nx; j++) for (let i = 1; i < nx; i++) { const s = v[at(i, j, k)] < 0; for (const [a, b, c, d, t] of [[at(i, j, k), at(i, j - 1, k), at(i, j - 1, k - 1), at(i, j, k - 1), at(i + 1, j, k)], [at(i, j, k), at(i - 1, j, k), at(i - 1, j, k - 1), at(i, j, k - 1), at(i, j + 1, k)], [at(i, j, k), at(i - 1, j, k), at(i - 1, j - 1, k), at(i, j - 1, k), at(i, j, k + 1)]]) { if (v[t] < 0 === s) continue; const q = [id[a], id[b], id[c], id[d]]; if (q.includes(-1)) continue; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } }
  const g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('part', new T.Float32BufferAttribute(C, 1)); return g;
}
/** The soft body: points on a ball, each on a spring, pulled along by its neighbours, pressed in by whatever touches it. */
class Jelly {
  constructor(detail) {
    const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, seen = new Map(), dir = [], index = [];
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join(); if (!seen.has(k)) { seen.set(k, dir.length / 3); dir.push(p.getX(i), p.getY(i), p.getZ(i)); } index.push(seen.get(k)); }
    g.dispose(); const n = this.n = dir.length / 3, near = Array.from({ length: n }, () => new Set()); this.dir = new Float32Array(dir); this.index = index;
    for (let i = 0; i < index.length; i += 3) for (let j = 0; j < 3; j++) { near[index[i + j]].add(index[i + (j + 1) % 3]); near[index[i + (j + 1) % 3]].add(index[i + j]); }
    this.near = new Uint16Array(n * 6); near.forEach((s, i) => { const l = [...s]; for (let j = 0; j < 6; j++) this.near[i * 6 + j] = l[j % l.length]; });
    this.d = new Float32Array(n); this.v = new Float32Array(n); this.geo = new T.BufferGeometry(); this.geo.setIndex(index);
    for (const [name, size] of [['position', 3], ['normal', 3], ['dent', 1]]) { const a = new T.BufferAttribute(new Float32Array(n * size), size); a.setUsage(T.DynamicDrawUsage); this.geo.setAttribute(name, a); }
  }
  /** press: things that touch it, in its own units (1 = its radius): { x, y, z, r } for a ball, with q and h for a block. */
  step(dt, press, move, push, kick, t, life) {
    const { n, dir, d, v, near } = this, h = dt / 2, speed = Math.hypot(move.x, move.y, move.z) || 1, long = Math.min(.3, speed * .03), mx = move.x / speed, my = move.y / speed, mz = move.z / speed;
    for (let s = 0; s < 2; s++) {
      let mean = 0; for (let i = 0; i < n; i++) mean += d[i]; mean /= n;
      const thick = Math.min(1, 26 * h), even = Math.min(.5, 5 * h); /* thick inside: small ripples die at once, large ones travel */
      for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 6) {
        const x = dir[j], y = dir[j + 1], z = dir[j + 2], along = x * mx + y * my + z * mz, side = (d[near[k]] + d[near[k + 1]] + d[near[k + 2]] + d[near[k + 3]] + d[near[k + 4]] + d[near[k + 5]]) / 6;
        const idle = life * (Math.sin(x * 2.3 + t * 1.3) * Math.sin(y * 2.1 - t * 1.1) + .8 * Math.sin(z * 2.6 + y * 1.4 + t * .9)); /* never quite a ball */
        v[i] += (70 * (long * (along * along * 1.5 - .5) + kick + idle - d[i]) + 1500 * (side - d[i]) - 200 * mean - (x * push.x + y * push.y + z * push.z) - 3 * v[i]) * h; v[i] += thick * ((v[near[k]] + v[near[k + 1]] + v[near[k + 2]] + v[near[k + 3]] + v[near[k + 4]] + v[near[k + 5]]) / 6 - v[i]); d[i] += even * (side - d[i]);
      }
      for (let i = 0; i < n; i++) d[i] = clamp(d[i] + v[i] * h, -.62, .5);
      for (const o of press) {
        const l = Math.hypot(o.x, o.y, o.z), reach = o.h ? o.h * 1.733 : o.r; if (l > 1.5 + reach) continue; const cut = l > reach ? Math.sqrt(1 - (reach / l) ** 2) * l : -9;
        for (let i = 0, j = 0; i < n; i++, j += 3) {
          const x = dir[j], y = dir[j + 1], z = dir[j + 2], t = x * o.x + y * o.y + z * o.z; if (t < cut || t <= 0) continue; let at;
          if (o.h) { /* where the ray from the middle meets the block */
            let a = 0, b = 9; for (let c = 0; c < 9; c += 3) { const u = o.m[c] * x + o.m[c + 1] * y + o.m[c + 2] * z, e = o.m[c] * o.x + o.m[c + 1] * o.y + o.m[c + 2] * o.z, i1 = (e - o.h) / (u || 1e-6), i2 = (e + o.h) / (u || 1e-6); a = Math.max(a, Math.min(i1, i2)); b = Math.min(b, Math.max(i1, i2)); } if (a >= b) continue; at = a;
          } else { const k = o.r * o.r - (l * l - t * t); if (k <= 0) continue; at = t - Math.sqrt(k); }
          const to = Math.max(at - 1.01, -.55); if (d[i] > to) { d[i] = lerp(d[i], to, .55); if (v[i] > 0) v[i] *= .3; }
        }
      }
    }
  }
  write(p, r) {
    const { n, dir, d, near, index } = this, P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array, D = this.geo.attributes.dent.array; N.fill(0);
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 6) { const f = r * (1 + d[i]); P[j] = p.x + dir[j] * f; P[j + 1] = p.y + dir[j + 1] * f; P[j + 2] = p.z + dir[j + 2] * f; let s = 0; for (let c = 0; c < 6; c++) s += d[near[k + c]]; D[i] = clamp(1 + Math.min(0, d[i]) * 1.5 - Math.max(0, s / 6 - d[i]) * 9, .25, 1); }
    for (let i = 0; i < index.length; i += 3) { const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } }
    for (const k of ['position', 'normal', 'dent']) this.geo.attributes[k].needsUpdate = true;
  }
}


export class Parts extends View {
  constructor(canvas, host, sound) {
    super(canvas, 30, 200); this.scene.environment = null; this.D = 24; this.camera.position.z = this.D; this.host = host; this.sound = sound; this.p = this.a = this.s = this.mk = this.part = this.clock = this.half = this.hush = 0; this.m = new T.Vector3(); this.track(host);
    const world = this.world = new C.World(); world.solver.iterations = 5; world.defaultContactMaterial.friction = .12; world.defaultContactMaterial.restitution = .45;
    const v = (value) => ({ value }), add = (type, i, r, mass, hull, group) => { const b = new C.Body({ mass, linearDamping: .02, angularDamping: .3 }), a = i * 2.39996; hull.forEach(([x, y, q]) => b.addShape(new C.Sphere(q), new C.Vec3(x, y, 0))); b.collisionFilterGroup = group; b.angularVelocity.set(Math.sin(i * 3.1), Math.cos(i * 1.7), Math.sin(i * 5.3)); b.quaternion.setFromEuler(i, i * 2.1, i * .7); b.position.set(Math.cos(a) * .3, Math.sin(a) * .3, (i % 5 - 2) * .1); world.addBody(b); return { type, i, r, b, hull, size: .01, show: r, off: 0, fx: 0, fy: 0, fz: 0, c: null }; };
    const n = this.count = touch ? 32 : 56; this.jelly = add('jelly', 0, 1.9, 9, [[0, 0, 1]], 4); this.glass = add('glass', 0, 1.5, 4, [[0, 0, 1]], 8);
    this.shapes = Array.from({ length: n }, (_, i) => { const kind = i % 7, matter = MATTER[MIX[(i * 5 + (i / 7 | 0) * 3) % MIX.length]], o = add('shape', i, .8, matter.w, SHAPES[kind].hull, 1); o.kind = kind; o.k = matter; o.up = i % 2 ? -1 : 1; o.j = i >> 1; o.free = 0; o.c = matter.c; return o; });
    this.all = [this.jelly, this.glass, ...this.shapes]; this.all.forEach((o, id) => { o.id = id; o.b.addEventListener('collide', (e) => { const f = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (f > 3 && this.seen && this.a > .6 && this.now - (this.said || 0) > .13) { this.said = this.now; if (o.k?.g) sound.ting(Math.min(.8, f / 14), o.i); else sound.knock(Math.min(.3, f / 30), o.type === 'glass' ? 2.2 : (o.k?.w || 1) * .8 + (o.i % 4) * .2); } }); });
    const total = this.all.length; this.data = new Float32Array(total * 8); this.tex = new T.DataTexture(this.data, total, 2, T.RGBAFormat, T.FloatType); this.u = { all: v(this.tex), eye: v(new T.Vector3()), words: v(new T.Texture()), ww: v(new T.Vector2(1, 1)), on: v(0) };
    this.near = new Float32Array(8); this.nid = new Float32Array(8);
    /* soft shadows on the wall behind the words; under the glass there is a bright spot */
    const quad = new T.InstancedBufferGeometry(), flat = new T.PlaneGeometry(2, 2); quad.index = flat.index; quad.setAttribute('position', flat.attributes.position); quad.instanceCount = total;
    const cast = new T.Mesh(quad, new T.ShaderMaterial({ uniforms: { ...this.u, k: v(0) }, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'precision highp sampler2D;uniform sampler2D all;varying vec2 q;varying vec3 c;varying float o,g;void main(){vec4 b=texelFetch(all,ivec2(gl_InstanceID,0),0);c=texelFetch(all,ivec2(gl_InstanceID,1),0).rgb;q=position.xy;g=gl_InstanceID==1?1.:0.;float h=max(b.z+5.,0.);o=.6/(1.+h*.12)*texelFetch(all,ivec2(gl_InstanceID,1),0).a*smoothstep(.05,.2,b.w);gl_Position=projectionMatrix*viewMatrix*vec4(b.xy+vec2(.14,-.42)*h+position.xy*b.w*(1.9+h*.12),-5.,1.);}', fragmentShader: 'uniform float k;varying vec2 q;varying vec3 c;varying float o,g;void main(){float d=dot(q,q),a=exp(-d*3.2)*smoothstep(1.,.5,d);a*=mix(1.,smoothstep(.0,.35,d)*.8,g);gl_FragColor=vec4(mix(vec3(.2,.22,.36),vec3(.1,.2,.85),clamp(c.b-c.r,0.,1.)*.75),a*o*k*.5);}' })); cast.frustumCulled = false; cast.renderOrder = -1; this.cast = cast; this.scene.add(cast);
    /* the glass: takes the finished picture and the words behind it, bends both */
    this.lens = { eye: this.u.eye, back: v(null), words: v(new T.Texture()), res: v(new T.Vector2(1, 1)), mid: v(new T.Vector2()), R: v(1), wb: v(new T.Vector4(0, 0, 1, 1)), on: v(0), ground: v(new T.Vector3(1, 1, 1)), ink: v(new T.Vector3(.055, .055, .055)) };
    this.sets = SHAPES.flatMap((shape, kind) => { const g = mesh(shape, touch ? .065 : kind < 2 ? .037 : .05); return [false, true].map((clear) => {
      const own = this.shapes.filter((o) => o.kind === kind && !!o.k.g === clear), geo = new T.InstancedBufferGeometry(), at = {}; geo.index = g.index; for (const k of ['position', 'normal', 'part']) geo.setAttribute(k, g.attributes[k]); geo.instanceCount = own.length;
      for (const k of ['pr', 'rot', 'col', 'duo', 'n1', 'n2']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(own.length * 4), 4); at[k].setUsage(T.DynamicDrawUsage); geo.setAttribute(k, at[k]); }
      own.forEach((o, k) => { at.col.setXYZW(k, ...o.k.c, clear ? o.k.g - 1 : o.k.m || 0); at.duo.setXYZW(k, ...o.k.duo); });
      const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: clear ? this.lens : this.u, transparent: clear, vertexShader: 'attribute float part;attribute vec4 pr,rot,col,duo,n1,n2;varying vec3 P,N;varying vec4 K0,K1;varying float M,Z;flat varying vec4 A,B;vec3 tu(vec3 v){return v+2.*cross(rot.xyz,cross(rot.xyz,v)+rot.w*v);}void main(){P=tu(position)*pr.w+pr.xyz;N=tu(normal);K0=col;K1=duo;M=part;Z=pr.w;A=n1;B=n2;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}', fragmentShader: clear ? GLASS : LIGHT.replace('varying vec4 K;', 'varying vec4 K0,K1;varying float M;').replace('void main(){', 'void main(){vec4 K=mix(K0,K1,smoothstep(-.8,.8,M/max(fwidth(M),1e-4)));') })); m.frustumCulled = false; m.visible = !!own.length; if (clear) { m.renderOrder = 4; m.onBeforeRender = (R) => { if (!this.shot) { this.shot = true; this.copy(R); } }; } this.scene.add(m); return { own, at, m, clear };
    }); });
    this.gum = new Jelly(touch ? 11 : 15); this.gum.u = { ...this.u, tone: v(new T.Vector3(...BLUE)), n1: v(new T.Vector4()), n2: v(new T.Vector4()) };
    const gum = new T.Mesh(this.gum.geo, new T.ShaderMaterial({ defines: { JELLY: 1 }, uniforms: this.gum.u, vertexShader: 'attribute float dent;uniform vec3 tone;uniform vec4 n1,n2;varying vec3 P,N;varying vec4 K;flat varying vec4 A,B;void main(){P=position;N=normal;K=vec4(tone,dent);A=n1;B=n2;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}', fragmentShader: LIGHT })); gum.frustumCulled = false; this.scene.add(gum);
    this.orb = new T.Mesh(new T.SphereGeometry(1, 64, 48), new T.ShaderMaterial({ uniforms: this.lens, transparent: true, vertexShader: 'varying vec3 P,N;void main(){vec4 q=modelMatrix*vec4(position,1.);P=q.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `${SEE}uniform vec2 mid;uniform float R;
      void main(){vec2 d=gl_FragCoord.xy-mid;float o=clamp(length(d)/R,0.,1.),m=mix(.66,1.12,pow(o,5.))-smoothstep(.93,1.,o)*.55,x=.012+.05*o*o*o;vec3 c=vec3(see(mid+d*(m-x)).r,see(mid+d*m).g,see(mid+d*(m+x)).b);
        vec3 n=normalize(N),w=normalize(eye-P),r=reflect(-w,n);float nv=max(dot(n,w),0.),e=1.-nv,fr=.03+.97*pow(e,4.5);
        c*=mix(vec3(1.),vec3(.8,.86,.98),smoothstep(.35,.95,o)*.75);c*=1.-.32*smoothstep(.86,.97,o)*smoothstep(1.,.97,o);c+=vec3(1.)*.3*pow(max(dot(n,normalize(vec3(.25,-.8,.45))),0.),7.);
        c=mix(c,film(room(r,.05)),min(fr,.55));c=1.-(1.-c)*(1.-min(film(lamps(r,.04)*.34),vec3(.85)));c+=film(lamps(reflect(-w,normalize(-n+vec3(0,0,1.4))),.08)*.02)*.25;gl_FragColor=vec4(c,1.);}` })); this.orb.renderOrder = 5; this.orb.frustumCulled = false;
    this.orb.onBeforeRender = (R) => this.copy(R);
    this.scene.add(this.orb);
    this.lens.words = this.u.words; this.orb.material.uniforms.words = this.u.words;
    this.tq = new T.Quaternion(); this.oq = new T.Quaternion(); this.te = new T.Euler(); this.t = { x: 0, y: 0, z: 0, k: 0, c: 0, q: false }; this.lines = []; this.hit = { d: 9, x: 0, y: 0, n: 0 };
    /* the mouse can take hold of a part and throw it */
    host.addEventListener('pointerdown', (e) => { this.from = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') return; const q = this.at(); let best = 9; for (const o of this.all) { const z = (this.D - o.b.position.z) / this.D, d = Math.hypot(o.b.position.x / z - q.x, o.b.position.y / z - q.y) * z - o.show; if (d < .4 && d - o.b.position.z * .3 < best) { best = d - o.b.position.z * .3; this.held = o; } } if (this.held) { e.preventDefault(); this.held.off = 0; host.style.cursor = 'grabbing'; } });
    this.up = (e) => { if (this.from && Math.hypot(e.clientX - this.from[0], e.clientY - this.from[1]) < 6 && e.type === 'pointerup') { this.tap(); sound.note(5); } if (this.held?.k && (this.held.k.m || this.held.k.g === 2)) { const l = this.held.b.position; for (const o of this.shapes) { const x = o.b.position.x - l.x, y = o.b.position.y - l.y, d = Math.hypot(x, y) + .2; if (o !== this.held && d < 3 && (o.k.m || o.k.g === 2)) { o.b.velocity.x += x / d * 7 * o.k.give; o.b.velocity.y += y / d * 7 * o.k.give; } } } /* let go: the magnets part */
      this.from = this.held = null; host.style.cursor = ''; }; addEventListener('pointerup', this.up); addEventListener('pointercancel', this.up);
  }
  resize() {
    this.H = 2 * this.D * Math.tan(this.camera.fov * Math.PI / 360); this.W = this.H * this.w / this.h; this.tall = this.W < this.H; this.lines.forEach((l) => l?.map.dispose()); this.lines = [];
    /* places spread evenly over the whole picture, on every depth, with room for the words */
    const { W, H, tall } = this, free = [tall ? W * .56 : W * .33, tall ? H * .1 : H * .15], hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, half = this.count / 2; this.slots = { 1: [], '-1': [] };
    for (const up of [1, -1]) for (let i = 1; this.slots[up].length < half && i < 4000; i++) { const x = (hal(i, 2) - .5) * W * (tall ? 1.02 : 1.04), y = hal(i, 3) * H * .54 * up; if (Math.abs(x) < free[0] + .9 && Math.abs(y) < free[1] + .9) continue; this.slots[up].push([x, y, -2.6 + hal(i, 5) * 4.4]); }
  }
  /** The words of one line as a picture, exactly as they stand on the page, and the space each word takes. */
  picture(i, el) {
    if (this.lines[i]) return this.lines[i]; const k = Math.min(2, devicePixelRatio || 1), w = el.offsetWidth, h = el.offsetHeight, pad = Math.round(h * .3), c = document.createElement('canvas'), g = c.getContext('2d'), s = getComputedStyle(el), gap = parseFloat(s.letterSpacing) || 0, em = parseFloat(s.fontSize); c.width = (w + pad * 2) * k; c.height = (h + pad * 2) * k; g.scale(k, k); g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.textBaseline = 'alphabetic';
    const f = g.measureText('H'), up = f.fontBoundingBoxAscent, down = f.fontBoundingBoxDescent, own = 'letterSpacing' in g; if (own) g.letterSpacing = gap + 'px';
    const rects = [...el.children].map((b) => { const y = b.offsetTop + (b.offsetHeight - up - down) / 2 + up; let x = b.offsetLeft + pad; if (own) g.fillText(b.textContent, x, y + pad); else for (const ch of b.textContent) { g.fillText(ch, x, y + pad); x += g.measureText(ch).width + gap; } return { b, x: b.offsetLeft + b.offsetWidth / 2 - w / 2, y: h / 2 - (y - em * .3), w: b.offsetWidth / 2 + em * .1, h: em * .47, mx: 0, my: 0, vx: 0, vy: 0 }; });
    const map = new T.CanvasTexture(c); map.colorSpace = T.NoColorSpace; map.anisotropy = 4; const x = Math.max(...rects.map((r) => Math.abs(r.x) + r.w)), y = Math.max(...rects.map((r) => Math.abs(r.y) + r.h)); return this.lines[i] = { map, rects, x, y, w: w + pad * 2, h: h + pad * 2 };
  }
  /** How far something is from the nearest word, and the way out. */
  word(p, r) {
    const o = this.hit, q = this.line, k = this.scale * (this.D - p.z) / this.D; o.d = 9; for (let n = 0; n < q.rects.length; n++) {
      const e = q.rects[n], dx = p.x - e.x * k, dy = p.y - e.y * k, ax = Math.abs(dx) - e.w * k, ay = Math.abs(dy) - e.h * k, out = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)), d = out + Math.min(Math.max(ax, ay), 0) - r; if (d >= o.d) continue; o.d = d; o.n = n;
      if (out > 1e-3) { o.x = Math.max(ax, 0) / out * Math.sign(dx); o.y = Math.max(ay, 0) / out * Math.sign(dy); } else { o.x = 0; o.y = Math.sign(dy) || 1; }
    } return o;
  }
  /** Keeps the picture so far, for the glass that is drawn next. */
  copy(R) { const w = this.canvas.width, h = this.canvas.height; let t = this.lens.back.value; if (!t || t.image.width !== w || t.image.height !== h) { t?.dispose(); t = this.lens.back.value = new T.FramebufferTexture(w, h); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; } R.state.activeTexture(R.getContext().TEXTURE0); /* three leaves the last used slot open, the copy would land in that texture */ R.copyFramebufferToTexture(t); }
  /** A push from the place that was clicked. */
  tap() { const m = this.at(); for (const { b } of this.all) { const x = b.position.x - m.x, y = b.position.y - m.y, d = Math.hypot(x, y) + .3, f = 13 * Math.exp(-d * .3); b.velocity.x += x / d * f; b.velocity.y += y / d * f; b.velocity.z += f * .3; b.angularVelocity.x -= y / d * f * .4; b.angularVelocity.y += x / d * f * .4; } }
  /** Nobody has a place: a slow current carries every piece, each answers by its own weight. Forces are collected in o.fx, o.fy, o.fz. */
  roam(o, k, give, t, h) {
    const p = o.b.position, { W, H, tall } = this, i = o.i, T1 = t * .24, A = p.x * .2 + T1 * 1.3 + 1, B = p.y * .34 - T1, E = p.x * .38 - T1 * 1.7, F = p.y * .54 + T1 * .8 + 2, go = (tall ? .7 : 1) * (1 + this.kick * .5) * k * (.65 + .35 * give), c = 1.15;
    o.fx += c * go * 1.9 * (-Math.sin(A) * Math.sin(B) + .96 * Math.sin(E) * Math.cos(F)) + Math.sin(t * (.7 + rnd(i, 8)) + i) * .8 * k; o.fy -= c * go * 1.25 * (Math.cos(A) * Math.cos(B) + 1.14 * Math.cos(E) * Math.sin(F)) + Math.cos(t * (.6 + rnd(i, 9)) + i * 2) * .8 * k; o.fz += Math.sin(t * .5 + i * 1.3) * .8 * k;
    const z = (this.D - p.z) / this.D, ex = Math.abs(p.x) - W * .49 * z, ey = Math.abs(p.y) - H * .47 * z; if (ex > 0) o.fx -= Math.sign(p.x) * ex * 12; if (ey > 0) o.fy -= Math.sign(p.y) * ey * 12; o.fz -= Math.sign(p.z) * Math.max(0, Math.abs(p.z) - 2.4) * 10;
    /* they keep a little air between them, so the picture stays full and never lumps together */
    const far = tall ? 2.1 : 3.3; for (const q of this.shapes) { if (q.i <= i) continue; const x = p.x - q.b.position.x, y = p.y - q.b.position.y, w = (p.z - q.b.position.z) * .5, d = Math.sqrt(x * x + y * y + w * w) + .01; if (d > far) continue; const near = (o.show + q.show) * 1.02, f = ((1 - d / far) * 15 + Math.max(0, 1 - d / near) * 70) * k / d; o.fx += x * f * give; o.fy += y * f * give; if (q.free) { q.fx -= x * f * q.k.give; q.fy -= y * f * q.k.give; } }
    /* metal feels the hand: it is drawn in and circles it; what is held pulls the other metals along */
    if (o.k.m || o.k.g === 2) { const l = this.held; if (l !== o && this.mk > .05) { const c = l ? l.b.position : this.m, pull = !l || l.k?.m || l.k?.g === 2, x = c.x - p.x, y = c.y - p.y, d = Math.hypot(x, y) + .01, R = l ? 6 : 4.4; if (pull && d < R && !(l && l.off)) { const f = (1 - d / R) * (l ? 26 : 13) * this.mk / d, s = i % 2 ? 1 : -1, turn = l ? .25 : .8; o.fx += (x - y * s * turn) * f; o.fy += (y + x * s * turn) * f; if (l) o.fz += (c.z - p.z) * f; } } }
    /* the big glass ball leaves a wake: whatever it passes whirls around it */
    if (this.part === 1) { const G = this.glass.b.position, x = p.x - G.x, y = p.y - G.y, d = Math.hypot(x, y) + .01, R = tall ? 3 : 4.6; if (d < R) { const f = (1 - d / R) * 17 * give / d, s = Math.sign(y) || 1; o.fx += (y * s * .9 + x * .5) * f; o.fy += (-x * s * .5 + y * .7) * f; } }
    const v = o.b.velocity, a = o.b.angularVelocity; a.x -= v.y * h * .22 * give; a.y += v.x * h * .22 * give;
  }
  /** Where a part wants to be now. k pulls it there, c calms it, q means it also takes the angle in this.tq. */
  aim(o, t) {
    const a = this.t, { W, H, tall, part } = this, s = this.s, i = o.i, J = this.jelly.b.position, half = this.count / 2; a.z = 0; a.k = 5; a.c = 1.7; a.q = false; a.drift = 0;
    /* first thrown to a place of its own, then left to the current */
    const fill = () => { const q = this.slots[o.up][o.j % half]; a.x = q[0]; a.y = q[1]; a.z = q[2]; a.k = 4.6 * (1 - o.free) ** 2 + .12; a.c = lerp(1.9, .55, o.free); a.drift = o.free; };
    if (s < .03) { a.x = a.y = 0; a.k = o.type === 'jelly' ? 14 : 30; a.c = 6; if (o.type === 'glass') { a.x = -W * .8; a.y = -3; a.k = 6; } return; }
    if (o.type === 'jelly') {
      if (part === 0) { a.x = tall ? .7 : W * .25; a.y = (tall ? 3.7 : 3.5) + Math.sin(t * .5) * .2; a.k = 16; a.c = 4; }
      else if (part === 1) { a.x = tall ? W * .8 : W * .62; a.y = 4.4; a.k = 9; a.c = 5; }
      else if (part === 2) { const g = t * .75 + s * 8; if (this.over && !touch) { a.x = this.m.x; a.y = (this.m.y < -1 ? -1 : 1) * Math.max(3.1, Math.abs(this.m.y)); } else { a.x = Math.sin(g) * W * (tall ? .14 : .22); a.y = H * (tall ? .265 : .27) + Math.sin(g * 2) * .3; } a.z = .4; a.k = 16; a.c = 5; }
      else { const g = soft(clamp((s - .8) / .1)); a.x = 0; a.y = (tall ? 2.75 : 2.85) * (1 - g); a.k = 26; a.c = 7; }
    } else if (o.type === 'glass') {
      const x = clamp((s - .2) / .19);
      if (part === 0) { a.x = tall ? -.9 : -W * .26; a.y = tall ? -3.6 : -3.5; a.z = 1.6; a.k = 8; }
      else if (part === 1) { a.x = (x - .5) * (this.box ? this.box.w / this.h * H : W * .7) * 1.12; a.y = tall ? .35 : .05; a.z = 2.4; a.k = 34; a.c = 10; } /* rolls over the words and makes them large and clear */
      else if (part === 2) { a.x = -J.x * .8; a.y = -J.y * .95; a.z = 1.4; }
      else { a.x = J.x; a.y = J.y; a.z = J.z; a.k = 60; a.c = 12; }
    } else if (part < 2) fill();
    else if (part === 2) {
      if (o.up * J.y > 0 && o.j % 5) { const x = J.x - o.b.position.x, y = J.y - o.b.position.y, z = J.z - o.b.position.z, d = Math.hypot(x, y, z) + .01, f = 3.8 / d; a.x = o.b.position.x + x * f; a.y = o.b.position.y + y * f; a.z = o.b.position.z + z * f; a.k = 9 * o.k.give; a.c = 1.6; } /* falls towards the soft body */
      else fill();
    } else {
      const g = soft(clamp((s - .8) / .13)), lane = i % 2, n = half, w = (i >> 1) / n * TAU + lane * Math.PI / n + (rnd(i, 1) - .5) * .5 + t * (lane ? -.2 : .26) * (1 + g) + s * (lane ? -4 : 5), beat = 1 + this.kick * .035, co = Math.cos(w), si = Math.sin(w), big = tall ? (lane ? 2.65 : 1.95) : (lane ? 6.1 : 4.1), tilt = (lane ? -.3 : .34) + (rnd(i, 2) - .5) * .3, own = .84 + rnd(i, 3) * .34;
      a.x = co * lerp(W * (tall ? (lane ? .52 : .36) : (lane ? .485 : .4)), big, g) * beat * own; a.y = lerp(si * H * (lane ? .47 : tall ? .33 : .33), si * big * .3 + co * big * tilt, g) * beat * own; a.z = lerp(lane ? -1.4 : .6, si * big * .94, g) + rnd(i, 4) - .5;
      a.k = 34; a.c = 8; this.te.set(t * (.3 + rnd(i, 5) * .5) + i, w * 2 + i, i * .7); this.tq.setFromEuler(this.te); a.q = true;
    }
  }
  update(dt, t) {
    this.lag = lerp(this.lag || .016, this.a > .3 ? dt : .016, .02); if (this.lag > .032 && this.canvas.width / this.w > 1.01) { this.dpr = Math.max(1, this.canvas.width / this.w * .85); this.lag = .016; this.fit(); } /* a slow machine gets a softer picture instead of a stutter */
    dt = Math.min(dt, .05); this.now = t; const was = this.s; this.s = lerp(this.s, this.p, 1 - Math.exp(-dt * 7)); const s = this.s, { H, tall } = this, one = H / this.h, box = this.box, turn = clamp((s - was) / dt * 6, -1, 1), g4 = soft(clamp((s - .8) / .12));
    const beat = calm ? 0 : this.sound.beat(), full = Math.floor(beat), half = Math.floor(beat * 2), tapped = half !== this.half; this.half = half; this.kick = calm ? 0 : Math.exp(-(beat - full) * 5); this.clock += dt;
    const part = Math.min(3, Math.floor((s + .02) / .2)); if (part !== this.part) { if (this.seen) this.sound.hit(part, part > this.part); this.part = part; this.clock = 0; this.shapes.forEach((o) => { o.free = Math.min(o.free, part === 2 ? 0 : .5); }); } this.shapes.forEach((o) => { o.free = s < .03 ? 0 : Math.min(1, o.free + dt / 2); });
    this.camera.position.set(this.over && !touch ? this.px * .35 : 0, this.over && !touch ? this.py * .2 : 0, this.D); this.camera.lookAt(0, 0, 0); this.u.eye.value.copy(this.camera.position);
    const m = this.m; if (this.over) { const q = this.at(); if (this.mk < .03) m.copy(q); const x = m.x, y = m.y; m.lerp(q, 1 - Math.exp(-dt * 16)); this.sp = lerp(this.sp || 0, Math.hypot(m.x - x, m.y - y) / Math.max(dt, .001), 1 - Math.exp(-dt * 8)); } this.mk = lerp(this.mk, this.over ? 1 : 0, 1 - Math.exp(-dt * 6));
    this.line = box?.el ? this.picture(box.i, box.el) : null; this.scale = box ? one * box.z : one;
    /* sizes */
    const open = soft(clamp((s - .025) / .035)), J = this.jelly, G = this.glass, e = 1 - Math.exp(-dt * 6), jr = (s < .03 ? (tall ? 1.75 : 2.7) * soft(clamp(this.a * 1.4 - .35)) : (tall ? [1.2, .7, 1.3, .72] : [2, 1.3, 2, .98])[part] * (1 + g4 * (tall ? .3 : .45))), gr = open * (tall ? [.95, 1.05, .85, 1.1] : [1.4, 1.6, 1.3, 1.42])[part] * (1 + g4 * (tall ? .3 : .45));
    J.r = lerp(J.r, jr, e); G.r = lerp(G.r, gr, e); J.show = J.r; G.show = G.r; for (const [o, k] of [[J, .62], [G, 1]]) { const q = o.b.shapes[0]; q.radius = Math.max(.05, o.r * k); q.updateBoundingSphereRadius(); o.b.boundingRadius = q.radius; o.b.aabbNeedsUpdate = true; }
    for (const o of this.shapes) {
      const own = .7 + rnd(o.i, 6) ** 1.5 * .75, to = open * own * (part === 3 ? lerp(tall ? .42 : .74, tall ? .3 : .62, g4) : tall ? .66 : 1.02); o.size = lerp(o.size, Math.max(.01, to), e); o.show = o.size * .82;
      if (Math.abs(o.size - (o.was || 0)) > o.size * .02) { o.was = o.size; o.hull.forEach(([x, y, r], k) => { const q = o.b.shapes[k]; q.radius = r * o.size; q.updateBoundingSphereRadius(); o.b.shapeOffsets[k].set(x * o.size, y * o.size, 0); }); o.b.updateBoundingRadius(); o.b.aabbNeedsUpdate = true; }
    }
    const solid = s > .055; J.b.collisionFilterMask = part !== 3 && solid ? 11 : 0; G.b.collisionFilterMask = (part === 0 || part === 2) && solid ? 5 : 0; for (const o of this.shapes) o.b.collisionFilterMask = !solid || o.out || (part === 3 && this.held !== o) ? 0 : 13;
    let pull = 0; if (this.held?.spent && this.line && this.word(m, .3).d > 1.5) this.held.spent = false; if (!this.held) this.shapes.forEach((o) => { o.spent = false; o.charge = 0; });
    const steps = Math.max(1, Math.ceil(dt * 60 - .2)), h = dt / steps, jv = J.b.velocity, a = this.t, hop = tapped && half % 2 === 0;
    if (this.a > .1 && !(calm && this.still === part)) for (let n = 0; n < steps; n++) {
      for (const o of this.all) {
        const b = o.b, p = b.position, v = b.velocity, held = this.held === o; this.aim(o, t); let fx = (a.x - p.x) * a.k, fy = (a.y - p.y) * a.k, fz = (a.z - p.z) * a.k, c = a.c; o.off = Math.max(0, o.off - h); o.out = false;
        if (o.off && a.k > 20) { fx *= .15; fy *= .15; c = 1.5; } /* thrown back: fly freely for a moment */
        const give = o.k?.give || 1; if (part !== 3) fy -= turn * 13 * give;
        if (a.drift) this.roam(o, a.drift, give, t, h);
        fx += o.fx; fy += o.fy; fz += o.fz; o.fx = o.fy = o.fz = 0;
        if (o.type === 'shape' && part !== 3 && solid) { const x = p.x - J.b.position.x, y = p.y - J.b.position.y, z = p.z - J.b.position.z, d = Math.hypot(x, y, z) + .001, deep = J.r + o.show * .7 - d; if (deep > 0) { const f = deep * (part === 2 ? 66 : 90); fx += x / d * f; fy += y / d * f; fz += z / d * f; c += 1.5; if (hop && n === 0 && part === 2) { const j = 4.5 + (o.i % 3) * 1.6; v.x += x / d * j; v.y += y / d * j; v.z += z / d * j; } } }
        if (held && !o.off) { const z = (this.D - p.z) / this.D; let dx = m.x * z - p.x, dy = m.y * z - p.y; const d = Math.hypot(dx, dy) || 1, q = Math.min(d, 2.4) / d; fx = dx * q * 170; fy = dy * q * 170; fz = (1.2 - p.z) * 24; c = 16; }
        else if (this.mk > .02 && !this.held && !(o === J && part === 2)) { const x = p.x - m.x, y = p.y - m.y, d = Math.hypot(x, y) + .001, q = o.show + .8; if (d < q) { const f = (q - d) * (o === J ? 12 : 46) * give * this.mk * (o === J ? 1 : clamp((this.sp || 0) / 7)); if (d < o.show + .2) c += 5 * (1 - clamp((this.sp || 0) / 7)); /* a quick hand sweeps them aside, a calm one can pick them up */ fx += x / d * f; fy += y / d * f; b.angularVelocity.x -= y / d * f * h * .4; b.angularVelocity.y += x / d * f * h * .4; } }
        /* the words are solid: a soft push from a little way off, and whatever still runs into them is thrown back like a ball off a wall */
        const sc = this.line && this.scale * (this.D - p.z) / this.D; if (this.line && !held && !o.off && o.type === 'shape' && s < .8 && Math.abs(p.x) < this.line.x * sc && Math.abs(p.y) < this.line.y * sc) { fy += o.up * 75; c = Math.max(c, 3); o.out = true; } /* left between the lines: led out */
        else if (this.line && box.k > .05 && s < .8 && !(o === G && part === 1)) {
          const r = o.show * .86, q = this.word(p, r), far = held ? 2.1 : .95; if (q.d < far) {
            const near = 1 - Math.max(q.d, 0) / far, vn = v.x * q.x + v.y * q.y, w = this.line.rects[q.n], f = (near * near * (held ? 560 : 70) + Math.max(0, -q.d) * 190) * box.k; fx += q.x * f; fy += q.y * f;
            if (held) { /* like poles: it trembles, the word leans away, and pressed for too long it is flung back */
              const shake = near ** 3 * 42; fx += Math.sin(t * 71 + n) * shake; fy += Math.cos(t * 83 + n) * shake; w.vx -= q.x * near * near * 5200 * h; w.vy += q.y * near * near * 5200 * h; pull = Math.max(pull, near); if (!o.spent) o.charge = (o.charge || 0) + near * near * h;
            }
            const flung = held && !o.spent && (o.charge > .16 || (vn < -5 && q.d < .5)); if (flung || (!held && vn < -1.2 && q.d < .12)) {
              const kick = flung ? 11 - vn : -vn * 1.85, push = flung ? 9 : Math.min(9, -vn); v.x += q.x * kick; v.y += q.y * kick; b.angularVelocity.x -= q.y * kick * .35; b.angularVelocity.y += q.x * kick * .35; b.angularVelocity.z += (q.x * v.y - q.y * v.x) * .12; if (flung) { o.off = .42; o.spent = true; o.charge = 0; }
              if (push > 3 && o.type === 'shape') { w.vx -= q.x * push * 38; w.vy += q.y * push * 38; if (this.seen && (flung || this.now - this.hush > .16)) { this.hush = this.now; this.sound.repel(push / 9); } }
            }
          }
        }
        const w = b.mass; b.force.set((fx - v.x * c) * w, (fy - v.y * c) * w, (fz - v.z * c) * w);
        if (a.q && !held && !o.off) { const q = this.oq.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).slerp(this.tq, 1 - Math.exp(-h * 9)); b.quaternion.set(q.x, q.y, q.z, q.w); b.angularVelocity.scale(Math.exp(-h * 9), b.angularVelocity); }
        else if (o.type === 'shape' && b.angularVelocity.lengthSquared() < .5 + rnd(o.i, 7)) { b.angularVelocity.x += Math.sin(o.i * 3.1) * h * 1.6; b.angularVelocity.y += Math.cos(o.i * 1.7) * h * 1.6; b.angularVelocity.z += Math.sin(o.i * 5.3) * h * .8; }
        const fast = v.length(); if (fast > 32) v.scale(32 / fast, v); const roll = b.angularVelocity.length(); if (roll > 9) b.angularVelocity.scale(9 / roll, b.angularVelocity);
      }
      const vx = jv.x, vy = jv.y, vz = jv.z; this.world.step(h);
      /* what presses into the soft body */
      const press = [], R = Math.max(J.r, .05), jp = J.b.position; if (part !== 3 && open > .9) for (const o of this.all) { if (o === J || (o === G && part === 1)) continue; const p = o.b.position; if (Math.hypot(p.x - jp.x, p.y - jp.y, p.z - jp.z) > R * 1.4 + o.show * 1.3) continue; if (o === G) { press.push({ x: (p.x - jp.x) / R, y: (p.y - jp.y) / R, z: (p.z - jp.z) / R, r: o.show / R }); continue; } const q = this.oq.set(o.b.quaternion.x, o.b.quaternion.y, o.b.quaternion.z, o.b.quaternion.w), c = (this.vv ||= new T.Vector3()); for (const [x, y, r] of o.hull) { c.set(x, y, 0).multiplyScalar(o.size).applyQuaternion(q); press.push({ x: (p.x + c.x - jp.x) / R, y: (p.y + c.y - jp.y) / R, z: (p.z + c.z - jp.z) / R, r: r * o.size / R }); } }
      if (this.mk > .3 && this.held !== J) { const x = (m.x - jp.x) / R, y = (m.y - jp.y) / R, d = Math.hypot(x, y); if (d < 1.2) press.push({ x, y, z: Math.sqrt(Math.max(0, 1 - d * d)) + .12, r: .42 }); }
      const f = .55; this.gum.step(h, press, jv, { x: (jv.x - vx) / h * f, y: (jv.y - vy) / h * f, z: (jv.z - vz) / h * f }, this.kick * .045, t, [.055, .045, .075, .02][part]);
    }
    if (pull > .03 && this.seen) this.sound.magnet(pull);
    this.still = part; this.gum.write(J.b.position, J.r);
    /* a word that was hit gives way a little and swings back */
    for (const l of this.lines) if (l) for (const w of l.rects) { if (!w.vx && !w.vy && !w.mx && !w.my) continue; w.vx += (-w.mx * 420 - w.vx * 13) * dt; w.vy += (-w.my * 420 - w.vy * 13) * dt; w.mx += w.vx * dt; w.my += w.vy * dt; if (Math.abs(w.mx) + Math.abs(w.my) + Math.abs(w.vx) * .02 + Math.abs(w.vy) * .02 < .05) w.mx = w.my = w.vx = w.vy = 0; w.b.style.translate = w.mx || w.my ? `${w.mx.toFixed(2)}px ${w.my.toFixed(2)}px` : ''; }
    const D = this.data, n = this.all.length; for (const o of this.all) {
      const p = o.b.position, c = o.k?.c || (o === J ? BLUE : WHITE); D.set([p.x, p.y, p.z, o === J ? J.r * .97 : o === G ? o.show : o.show * .8], o.id * 4); D.set([c[0], c[1], c[2], o.k?.g ? .42 : 1], (n + o.id) * 4);
    } this.tex.needsUpdate = true;
    const eight = (o) => { const f = this.near, q = this.nid, p = o.b.position; f.fill(1e9); q.fill(o.id); for (const c of this.all) { if (c === o || c === G || c.k?.g) continue; const x = c.b.position, d = Math.hypot(p.x - x.x, p.y - x.y, p.z - x.z) - c.show; if (d >= f[7]) continue; let k = 7; while (k && f[k - 1] > d) { f[k] = f[k - 1]; q[k] = q[k - 1]; k--; } f[k] = d; q[k] = c.id; } return q; };
    this.shot = false; for (const { own, at, m: mesh, clear } of this.sets) { own.forEach((o, k) => { const p = o.b.position, q = o.b.quaternion; at.pr.setXYZW(k, p.x, p.y, p.z, o.size); at.rot.setXYZW(k, q.x, q.y, q.z, q.w); if (clear) return; const e = eight(o); at.n1.setXYZW(k, e[0], e[1], e[2], e[3]); at.n2.setXYZW(k, e[4], e[5], e[6], e[7]); }); at.pr.needsUpdate = at.rot.needsUpdate = true; if (!clear) at.n1.needsUpdate = at.n2.needsUpdate = true; mesh.visible = own.length && open > .01; }
    const ej = eight(J); this.gum.u.n1.value.set(ej[0], ej[1], ej[2], ej[3]); this.gum.u.n2.value.set(ej[4], ej[5], ej[6], ej[7]);
    this.cast.material.uniforms.k.value = soft(clamp(this.a * 1.6 - .3)) * lerp(.7, 1, 1 - soft(clamp((s - .9) / .1)));
    const L = this.lens, k = this.canvas.width / this.w, gp = G.b.position, z = this.D / (this.D - gp.z); this.orb.visible = G.r > .02; this.orb.position.set(gp.x, gp.y, gp.z); this.orb.scale.setScalar(Math.max(.01, G.r)); L.res.value.set(this.canvas.width, this.canvas.height); const v = (this.mv ||= new T.Vector3()).set(gp.x, gp.y, gp.z).project(this.camera); L.mid.value.set((v.x + 1) / 2 * this.canvas.width, (v.y + 1) / 2 * this.canvas.height); L.R.value = G.r * z / one * k * 1.01;
    if (this.line) { const q = this.line; this.u.words.value = q.map; L.on.value = box.on; this.u.on.value = box.on; this.u.ww.value.set(q.w * this.scale, q.h * this.scale); L.wb.value.set(this.canvas.width / 2, this.canvas.height / 2, q.w * box.z * k, q.h * box.z * k); } else L.on.value = this.u.on.value = 0;
  }
  dispose() { removeEventListener('pointerup', this.up); removeEventListener('pointercancel', this.up); this.tex.dispose(); this.lens.back.value?.dispose(); this.lines.forEach((l) => l?.map.dispose()); super.dispose(); }
}
