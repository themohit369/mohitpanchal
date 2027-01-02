/* The last room of js/wall.js, built anew (28 Dec 13:30; before it: rubber ducks, names printed on the walls).
   It is the first room again, but the name is no longer printed: the four walls are tens of thousands of small white keys, and the name comes out of them in relief, row after row in every language, every third row in blue. Under each key is a spring, and neighbours pull on each other, so whatever touches a wall sends a ring through it, round the corners as well.
   Porcelain balls fly through the room and mirror it. Where one strikes, the keys give way and a wave runs through the names. The pointer lifts the keys and pushes the balls, a click strikes the walls. When the room closes, the balls gather in the middle, where the stone will be.
   All sizes in room units: the room is 2 high and 2X wide, the visitor looks from 0 along -z. */
import { T, calm } from './gl.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mod = (a, n) => ((a % n) + n) % n, rnd = (i) => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); }, ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/* 28 Dec 23:45: keys .050 instead of .036 and 140 rows instead of 205: half as many, the room is a good third lighter */
const KEY = .050, NEAR = -1.9, DEEP = 140 /* rows of keys into the depth */, HIGH = .055 /* how far a letter stands out */, FINE = 96 /* a row of names is drawn this fine */, BASE = .012;
const BALLS = 17, NEARLY = 80 /* rows that need their side flanks; those behind are too small to show them */;

/* the same in both shaders: which key lies at a place of the walls */
const ROOM = `uniform sampler2D keys;uniform float X,NX,NY;
/* place on the way round: floor, right wall, ceiling, left wall */
float round4(vec3 p,vec3 a){return a.y<-.5?(p.x+X)/(2.*X)*NX:a.x>.5?NX+(p.y+1.)*.5*NY:a.y>.5?NX+NY+(X-p.x)/(2.*X)*NX:2.*NX+NY+(1.-p.y)*.5*NY;}
vec3 white(vec3 n){return vec3(.955,.965,1.)*(n.y<-.5?1.:n.y>.5?.975:.985);}`;

export class Keys {
  /** names: (g, id, x, y, w, h) draws a name; words: their order; row: { pitch, side } of the strips. */
  constructor(names, words, row) {
    this.names = names; this.words = words; this.row = row; this.group = new T.Group(); this.group.visible = false; this.time = 0;
    this.balls = Array.from({ length: BALLS }, (_, i) => { const r = i === 0 ? .25 : .07 + .125 * rnd(i) ** 1.4; return { i, r, kind: i % 3 === 1 ? 1 : 0, x: (rnd(i + 9) - .5) * 1.6, y: (rnd(i + 19) - .5) * 1.4, z: -3 - 2.6 * rnd(i + 29), vx: (rnd(i + 39) - .5) * 1.6, vy: (rnd(i + 49) - .5) * 1.6, vz: (rnd(i + 59) - .5) * 1.4, hit: 0 }; });
    { const g = new T.InstancedBufferGeometry(), s = new T.SphereGeometry(1, 48, 32); g.index = s.index; g.setAttribute('position', s.attributes.position); this.at = new T.InstancedBufferAttribute(new Float32Array(BALLS * 4), 4); this.at.setUsage(T.DynamicDrawUsage); this.kind = new T.InstancedBufferAttribute(new Float32Array(BALLS * 2), 2); this.kind.setUsage(T.DynamicDrawUsage); g.setAttribute('at', this.at); g.setAttribute('kind', this.kind); g.instanceCount = BALLS; this.bg = g; }
    const u = this.u = { keys: { value: null }, X: { value: 1 }, NX: { value: 1 }, NY: { value: 1 }, grid: { value: new T.Vector4() }, open: { value: 0 }, others: { value: Array.from({ length: BALLS }, () => new T.Vector4()) } };
    this.keyMat = new T.ShaderMaterial({ uniforms: { ...u, from: { value: 0 } }, vertexShader: ROOM + `uniform vec4 grid;/* keys round, keys deep, near edge, depth of one */
uniform float from;attribute float side;varying vec3 col;varying float far;
vec4 key(ivec2 c){int w=int(grid.x);return texelFetch(keys,ivec2((c.x+w)%w,clamp(c.y,0,int(grid.y)-1)),0);}
void main(){int w=int(grid.x),id=gl_InstanceID+int(from)*w;ivec2 c=ivec2(id%w,id/w);float q=float(c.x)+.5;vec4 k=key(c);
 vec3 o,U,A;float su;if(q<NX){A=vec3(0.,-1.,0.);U=vec3(1.,0.,0.);su=2.*X/NX;o=vec3(-X+q*su,-1.,0.);}else if(q<NX+NY){A=vec3(1.,0.,0.);U=vec3(0.,1.,0.);su=2./NY;o=vec3(X,-1.+(q-NX)*su,0.);}else if(q<2.*NX+NY){A=vec3(0.,1.,0.);U=vec3(-1.,0.,0.);su=2.*X/NX;o=vec3(X-(q-NX-NY)*su,1.,0.);}else{A=vec3(-1.,0.,0.);U=vec3(0.,-1.,0.);su=2./NY;o=vec3(-X,1.-(q-2.*NX-NY)*su,0.);}
 o.z=grid.z-(float(c.y)+.5)*grid.w;far=-o.z;float gap=mix(.955,1.,smoothstep(2.6,4.2,far)),h=k.x;
 /* of the two flanks only the one towards the visitor is ever seen */ float px=side>1.5?(dot(cameraPosition-o,U)>0.?.5:-.5):position.x;vec3 p=o+U*px*su*gap+vec3(0.,0.,position.z*grid.w*gap)-A*(position.y>.5?h:-.30);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 vec3 W=white(A),blue=vec3(.125,.294,1.),sky=vec3(.60,.70,1.);float run=smoothstep(.004,.042,abs(k.w));
 if(side>.5){vec3 flank=mix(mix(sky,blue*.8,k.y),mix(vec3(.80,.86,1.),blue*.66,k.y),position.y>.5?1.:0.);flank=mix(flank,blue*.82,run*.8);if(side>1.5)flank*=.92;col=flank;return;}
 /* light: the tops are white, lower keys next to high ones lie in a soft blue shade, the flanks show the blue between the keys */
 float a=key(c+ivec2(1,0)).x,b=key(c-ivec2(1,0)).x,d=key(c+ivec2(0,1)).x,e=key(c-ivec2(0,1)).x,a2=key(c+ivec2(2,1)).x,b2=key(c+ivec2(-2,1)).x;
 float low=(max(a-h,0.)+max(b-h,0.)+max(d-h,0.)*1.3+max(e-h,0.)*1.3+max(a2-h,0.)+max(b2-h,0.))/.055,shade=exp(-low*.26)*(1.-k.z);
 /* it leans with the wave: one side of a ring catches the light */ float lean=clamp((e-d)*7.+(b-a)*4.,-1.,1.);
 vec3 top=mix(mix(sky*.94,W,shade),blue*(1.+.10*lean),k.y);top*=1.+.05*lean;/* a wave carries colour with it */ top=mix(top,mix(blue,vec3(.45,.60,1.),.35),run*.72*(1.-k.y));
 vec2 r=vec2(X-abs(o.x),1.-abs(o.y));float cr=abs(A.y)>.5?r.x:r.y;top*=mix(vec3(.84,.88,1.),vec3(1.),smoothstep(0.,.34,cr));
 col=top;}`, fragmentShader: `varying vec3 col;varying float far;
void main(){vec3 c=mix(col,vec3(.94,.945,.98)*1.03,smoothstep(4.6,9.2,far));gl_FragColor=vec4(c,1.);}` });
    this.farMat = this.keyMat.clone(); this.farMat.uniforms = { ...u, from: { value: NEARLY } };
    this.ballMat = new T.ShaderMaterial({ uniforms: u, vertexShader: `attribute vec4 at;attribute vec2 kind;varying vec3 n,w;varying vec2 k;flat varying int id;void main(){n=position;w=at.xyz+position*at.w;k=kind;id=gl_InstanceID;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: ROOM + `uniform vec4 grid,others[${BALLS}];varying vec3 n,w;varying vec2 k;flat varying int id;
/* what a ray sees: the walls with their names, a bright window behind the visitor, white in the depth */
vec3 look(vec3 o,vec3 d){vec3 t3=(sign(d)*vec3(X,1.,1e3)-o)/(d+vec3(1e-5));float t=min(t3.x,t3.y);vec3 p=o+d*t,a=t3.x<t3.y?vec3(sign(d.x),0.,0.):vec3(0.,sign(d.y),0.);
 float v=(grid.z-p.z)/grid.w;vec3 c=white(a),blue=vec3(.125,.294,1.);vec4 q=texture(keys,vec2(round4(p,a)/grid.x,v/grid.y));
 if(v>0.&&v<grid.y){c=mix(c,blue,q.y);c=mix(c,mix(vec3(.66,.75,1.),blue,.25),clamp(.55-abs(q.x-.035)*22.,0.,1.)*(1.-q.y));}
 c=mix(c,vec3(.965,.972,1.),smoothstep(4.6,9.2,-p.z));/* behind the visitor it gets darker, with one soft window */ float z=smoothstep(-1.9,.8,p.z);c=mix(c,vec3(.36,.47,.95),z*.75);
 for(int i=0;i<${BALLS};i++){if(i==id)continue;vec3 m=others[i].xyz-o;float r=others[i].w,b=dot(m,d),h=dot(m,m)-b*b;if(b>0.&&h<r*r)c=mix(c,vec3(.70,.78,1.),.8);}
 return c;}
void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w),R=reflect(-E,N);float f=pow(1.-max(dot(N,E),0.),4.);
 /* light from the window and from the white walls; the near wall gives more */
 float sun=max(dot(N,normalize(vec3(-.45,.75,.55))),0.),ao=1.;for(int i=0;i<${BALLS};i++){if(i==id)continue;vec3 m=others[i].xyz-w;float l=length(m),r=min(others[i].w/l,.95);ao*=1.-clamp(dot(N,m/l)*.8+.2,0.,1.)*r*r;}
 vec3 blue=vec3(.125,.294,1.),refl=look(w,R),base;float mir;
 if(k.x<.5){base=mix(vec3(.34,.46,.98),vec3(.985,.99,1.),smoothstep(-.80,.62,N.y*.75+N.z*.22+sun*.45));mir=.16+.62*f;}else{base=mix(vec3(.03,.09,.55),blue*1.05,smoothstep(-.8,.9,N.y*.6+sun*.7));mir=.17+.75*f;}
 vec3 c=mix(base*mix(vec3(.42,.52,.95),vec3(1.),ao),refl,mir);
 vec3 H=normalize(normalize(vec3(-.45,.75,.55))+E);float s=max(dot(N,H),0.);c+=pow(s,420.)*.9+pow(s,40.)*.10;c+=k.y*vec3(.05,.10,.22);
 c=mix(c,vec3(.968,.973,1.),smoothstep(5.6,9.4,-w.z));gl_FragColor=vec4(c,1.);}` });
    { const m = new T.Mesh(this.bg, this.ballMat); m.frustumCulled = false; this.group.add(m); this.ballMesh = m; }
    this.ray = new T.Vector3(); this.p = new T.Vector3();
  }
  /** Lays the keys for a room of this width and draws the names key by key. */
  fit(X) {
    if (this.X === X) return; this.X = X; const nx = this.nx = Math.round(2 * X / KEY), ny = this.ny = Math.round(2 / KEY), W = this.W = 2 * (nx + ny), H = this.H = DEEP, n = W * H; this.h = new Float32Array(n); this.w = new Float32Array(n); this.v = new Float32Array(n); this.data = new Float32Array(n * 4);
    this.tex?.dispose(); this.tex = new T.DataTexture(this.data, W, H, T.RGBAFormat, T.FloatType); this.tex.minFilter = this.tex.magFilter = T.NearestFilter; const u = this.u; u.keys.value = this.tex; u.X.value = X; u.NX.value = nx; u.NY.value = ny; u.grid.value.set(W, H, NEAR, KEY);
    for (const m of this.mesh || []) { this.group.remove(m); m.geometry.dispose(); } /* one key: its top, its front and the flank towards the visitor */
    const P = [], S = [], I = [], quad = (s, ...q) => { const a = P.length / 3; q.forEach((c) => { P.push(...c); S.push(s); }); I.push(a, a + 1, a + 2, a, a + 2, a + 3); }, a = .5; quad(0, [-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a]); quad(1, [-a, 0, a], [a, 0, a], [a, 1, a], [-a, 1, a]); quad(2, [a, 0, a], [a, 0, -a], [a, 1, -a], [a, 1, a]);
    this.mesh = [[this.keyMat, 18, NEARLY], [this.farMat, 12, H - NEARLY]].map(([mat, count, rows]) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('side', new T.Float32BufferAttribute(S, 1)); g.setIndex(I.slice(0, count)); g.instanceCount = rows * W; mat.side = T.DoubleSide; const m = new T.Mesh(g, mat); m.frustumCulled = false; this.group.add(m); return m; });
    /* the names: for each language one picture as wide as the floor, one as wide as a wall is high; a key takes the mean of what lies on it */
    const draw = (id, w) => { const k = 4, c = document.createElement('canvas'); c.width = w * k; c.height = FINE; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; this.names(q, id, w * k * .022, FINE * .10, w * k * .956, FINE * .80); const d = q.getImageData(0, 0, w * k, FINE).data, o = new Float32Array(w * FINE), b = 2; for (let y = 0; y < FINE; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -b; j <= b - 1; j++) { const yy = y + j; if (yy >= 0 && yy < FINE) for (let i = 0; i < k; i++) s += d[(yy * w * k + x * k + i) * 4 + 3]; } o[y * w + x] = ease(.30, .72, s / (255 * k * b * 2)); } return o; };
    this.wide = this.words.map((id) => draw(id, nx)); this.tall = this.words.map((id) => draw(id, ny)); this.fresh = true;
  }
  /** Strikes the walls at a place: keys go in, a ring runs out. */
  strike(c, r, force, size = 3.2) { const { W, H, v } = this, n = Math.ceil(size * 2.2), y0 = Math.round(r), x0 = Math.round(c); for (let y = Math.max(0, y0 - n); y <= Math.min(H - 1, y0 + n); y++) for (let x = x0 - n; x <= x0 + n; x++) { const d = ((x - c) ** 2 + (y - r) ** 2) / (size * size); if (d < 5) v[y * W + mod(x, W)] -= force * Math.exp(-d); } }
  /** Key under a place on a wall; side: 0 floor, 1 right, 2 ceiling, 3 left. */
  cell(side, x, y) { const { nx, ny, X } = this; return side === 0 ? (x + X) / (2 * X) * nx - .5 : side === 1 ? nx + (y + 1) / 2 * ny - .5 : side === 2 ? nx + ny + (X - x) / (2 * X) * nx - .5 : 2 * nx + ny + (1 - y) / 2 * ny - .5; }
  aim(cam, px, py) { this.ray.set(px, py, .5).unproject(cam).sub(cam.position); this.ray.divideScalar(-this.ray.z || 1); this.from = cam.position; }
  /** Where the pointer's ray meets the walls. */
  spot() { const { x, y } = this.ray, f = this.from, tx = x ? ((x > 0 ? this.X : -this.X) - f.x) / x : 1e9, ty = y ? ((y > 0 ? 1 : -1) - f.y) / y : 1e9, t = Math.min(tx, ty), side = tx < ty ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; return { side, z: f.z - t, c: this.cell(side, f.x + x * t, f.y + y * t) }; }
  /** A click. */
  hit() {
    if (!this.group.visible || this.intro < .5 || !this.from) return false; const s = this.spot(), r = (NEAR - s.z) / KEY; if (r < this.H) this.strike(s.c, r, 4.2, 4.3);
    { const z = clamp(Math.min(s.z < -7 ? -4.2 : s.z, -2.4), -7, -2.4), row = Math.round((NEAR - z) / KEY); for (let y = Math.max(0, row - 5); y <= Math.min(this.H - 1, row + 5); y++) { const f = 2.1 * Math.exp(-((y - row) ** 2) / 7); for (let x = 0; x < this.W; x++) this.v[y * this.W + x] += f; } } /* and a ring that runs round the whole room */
    for (const b of this.balls) { const k = this.from.z - b.z, dx = b.x - this.from.x - this.ray.x * k, dy = b.y - this.from.y - this.ray.y * k, d = Math.hypot(dx, dy) || .01, f = 3.4 * Math.exp(-d * d * .8); b.vx += dx / d * f; b.vy += dy / d * f; b.vz += (rnd(b.i + this.time) - .5) * f * 1.4; b.hit = 1; }
    return true;
  }
  /** intro: 0 the keys lie under the printed names, 1 they have pushed through; gather: 0 to 1, the balls come together; trip: way of the rows, as for the strips. */
  update(dt, t, { on, intro, gather, trip, X, cam, px, py, over, sound }) {
    this.group.visible = on; this.intro = intro; if (!on) { this.fresh = true; return; } this.fit(X); this.time = t; this.aim(cam, px, py);
    const { W, H, h, v, w, nx, ny, data } = this, { pitch, side } = this.row, L = pitch * side, n = W * H, first = this.fresh; this.fresh = false; if (first) { v.fill(0); w.fill(0); }
    const still = calm, hh = Math.min(dt, .034), steps = still ? 0 : Math.max(1, Math.ceil(hh / .0085)), d = steps ? hh / steps : 0;
    this.fly(hh, t, gather, intro, over && !still, sound);
    /* the pointer lifts the keys under it */
    let lift = null; if (over && !still && intro > .6) { const s = this.spot(), r = (NEAR - s.z) / KEY; if (r < H + 10) lift = { c: s.c, r }; this.lc = lift ? lift.c : null; }
    if (lift) { const m = Math.min(1, Math.hypot(px - (this.lx ?? px), py - (this.ly ?? py)) / Math.max(dt, .008)), f = (1.6 + 5 * m) * hh, S = 4, k = 9; for (let y = Math.max(0, Math.round(lift.r) - k); y <= Math.min(H - 1, Math.round(lift.r) + k); y++) for (let x = Math.round(lift.c) - k; x <= Math.round(lift.c) + k; x++) { const q = ((x - lift.c) ** 2 + (y - lift.r) ** 2) / (S * S); if (q < 4.6) v[y * W + mod(x, W)] += f * Math.exp(-q); } } this.lx = px; this.ly = py;
    /* springs: every key wants back, and is drawn along by its neighbours; round the room there is no end */
    const C = 1245, K = 70, D = Math.exp(-d * 3.1); for (let s = 0; s < steps; s++) {
      for (let y = 0; y < H; y++) { const a = y * W, up = y ? -W : W, dn = y < H - 1 ? W : -W; for (let x = 0; x < W; x++) { const i = a + x, c = w[i]; v[i] = (v[i] + ((w[x ? i - 1 : a + W - 1] + w[x < W - 1 ? i + 1 : a] + w[i + up] + w[i + dn] - 4 * c) * C - K * c) * d) * D; } }
      for (let i = 0; i < n; i++) { const c = w[i] + v[i] * d; w[i] = c > .20 ? .20 : c < -.10 ? -.10 : c; }
    }
    /* what the keys show: the names, on their way to the visitor */
    const rate = first ? 1 : 1 - Math.exp(-hh * 13), nw = this.words.length; for (let y = 0; y < H; y++) {
      const z = NEAR - (y + .5) * KEY, rr = (trip - (z + L + 1.55)) / pitch, r0 = Math.round(rr), r = mod(r0, side), f = r0 - rr /* -.5 to .5, towards the visitor */, near = Math.min(FINE - 1, Math.floor((.5 - f) * FINE)), deep = Math.min(FINE - 1, Math.floor((.5 + f) * FINE)), hue = r % 3 === 0 ? 1 : 0, k = ease(0, 1, clamp(intro * 1.9 - .9 * (y / H))), base = -.09 + (.09 + BASE) * Math.min(1, k * 2.2), tall = HIGH * ease(.3, 1, k), a = y * W;
      for (let s = 0, x = 0; s < 4; s++) { const m = (s & 1 ? this.tall : this.wide)[(r * 5 + (s === 2 ? 1 : s)) % nw], len = s & 1 ? ny : nx, row = (s ? near : deep) * len; for (let j = 0; j < len; j++, x++) { const i = a + x, q = m[row + (s ? len - 1 - j : j)]; h[i] += (q - h[i]) * rate; const e = i * 4, g = h[i]; data[e] = base + g * tall + w[i] * k; data[e + 1] = hue * g; data[e + 2] = 0; data[e + 3] = w[i] * k; } }
    }
    this.shadows(); this.tex.needsUpdate = true;
    this.balls.forEach((b, i) => { this.at.setXYZW(i, b.x, b.y, b.z, b.r * b.size); this.kind.setXY(i, b.kind, b.hit); this.u.others.value[i].set(b.x, b.y, b.z, b.r * b.size); }); this.at.needsUpdate = this.kind.needsUpdate = true; this.ballMesh.visible = intro > .3;
  }
  /** Soft shadows of the balls on the four walls. */
  shadows() { const { W, H, X, data } = this; for (const b of this.balls) { const y0 = (NEAR - b.z) / KEY - .5; for (let s = 0; s < 4; s++) { const d = s === 0 ? b.y + 1 : s === 1 ? X - b.x : s === 2 ? 1 - b.y : X + b.x, R = b.r * b.size; if (d > .75 || R < .01) continue; const c = this.cell(s, b.x, b.y), S = (R * .75 + d * .42) / KEY, f = .62 * (R * R) / (R * R + d * d * .30) * (s === 0 ? 1 : .8), n = Math.ceil(S * 2); for (let y = Math.max(0, Math.round(y0) - n); y <= Math.min(H - 1, Math.round(y0) + n); y++) for (let x = Math.round(c) - n; x <= Math.round(c) + n; x++) { const q = ((x - c) ** 2 + (y - y0) ** 2) / (S * S); if (q < 4) { const e = (y * W + mod(x, W)) * 4 + 2; data[e] = 1 - (1 - data[e]) * (1 - f * Math.exp(-q * 1.3)); } } } } }
  /** The balls: they never tire, bounce off keys and off each other. */
  fly(dt, t, gather, intro, over, sound) {
    const { X, W, H, balls } = this, d = dt / 2, small = Math.min(1, .55 + .30 * X); for (const b of balls) { const k = clamp(intro * 2.2 - .9 - .3 * b.i / BALLS), q = 1 - k; b.size = (1 - q * q * q * (1 - 2 * k)) * small * (k > 0 ? 1 : 0); b.hit *= Math.exp(-dt * 5); }
    if (!calm) for (let s = 0; s < 2; s++) {
      for (const b of balls) {
        const i = b.i, R = b.r * b.size; if (gather > 0) { const k = 26 * gather; b.vx -= b.x * k * d; b.vy -= b.y * k * d; b.vz -= (b.z + 4.1) * k * d; const q = Math.exp(-d * 4.2 * gather); b.vx *= q; b.vy *= q; b.vz *= q; }
        else { /* a slow turning stream carries them; whoever got slow is taken along, whoever is wild calms down */ const a = t * .13 + i, v = Math.hypot(b.vx, b.vy, b.vz) || .01, want = .62 + .30 * rnd(i + 5), k = (want / v - 1) * (v < want ? 1.6 : .55) * d; b.vx += b.vx * k - b.y * .22 * d + Math.sin(a) * .12 * d; b.vy += b.vy * k + b.x * .22 * d + Math.cos(a * 1.3) * .12 * d; b.vz += b.vz * k - (b.z + 3.9) * .30 * d; }
        if (over) { const k = this.from.z - b.z, dx = b.x - this.from.x - this.ray.x * k, dy = b.y - this.from.y - this.ray.y * k, e = Math.hypot(dx, dy) || .01, r = R + .30; if (e < r) { const f = (1 - e / r) * 22; b.vx += dx / e * f * d; b.vy += dy / e * f * d; } }
        b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d;
        const row = Math.round((NEAR - b.z) / KEY - .5); for (let q = 0; q < 4; q++) { const c = this.cell(q, b.x, b.y), up = row >= 0 && row < H ? this.data[(row * W + mod(Math.round(c), W)) * 4] : BASE, m = (q & 1 ? X : 1) - R - clamp(up, 0, .16), g = q === 0 ? -b.y : q === 1 ? b.x : q === 2 ? b.y : -b.x, v = q === 0 ? -b.vy : q === 1 ? b.vx : q === 2 ? b.vy : -b.vx; if (g <= m) continue; if (q === 0) b.y = -m; else if (q === 1) b.x = m; else if (q === 2) b.y = m; else b.x = -m; if (v <= 0) continue; if (q & 1) b.vx *= -.94; else b.vy *= -.94; const force = Math.min(3, v); this.strike(c, (NEAR - b.z) / KEY - .5, (.9 + 2.2 * force) * (.6 + R * 4), 1.45 + R / KEY * .55); if (v > .12) { b.hit = Math.min(1, .3 + v * .5); if (intro > .9) sound.drop?.(clamp(b.x / X, -1, 1), clamp(v / 2.2) * (.5 + R * 2.5), b.r); } }
        if (b.z > -2.75) { b.z = -2.75; b.vz = -Math.abs(b.vz); } if (b.z < -6.4) { b.z = -6.4; b.vz = Math.abs(b.vz); }
      }
      for (let i = 0; i < BALLS; i++) for (let j = i + 1; j < BALLS; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, r = a.r * a.size + b.r * b.size, q = dx * dx + dy * dy + dz * dz; if (q >= r * r || q < 1e-7) continue; const e = Math.sqrt(q), x = dx / e, y = dy / e, z = dz / e, ma = a.r ** 3, mb = b.r ** 3, wa = mb / (ma + mb), wb = 1 - wa, o = r - e; a.x -= x * o * wa; a.y -= y * o * wa; a.z -= z * o * wa; b.x += x * o * wb; b.y += y * o * wb; b.z += z * o * wb; const v = (b.vx - a.vx) * x + (b.vy - a.vy) * y + (b.vz - a.vz) * z; if (v < 0) { const f = -v * (gather > 0 ? 1.1 : 1.92); a.vx -= x * f * wa; a.vy -= y * f * wa; a.vz -= z * f * wa; b.vx += x * f * wb; b.vy += y * f * wb; b.vz += z * f * wb; if (v < -.5 && !gather) sound.flap?.(clamp(a.x / X, -1, 1), clamp(-v / 4) * .4); } }
    }
  }
  dispose() { this.tex?.dispose(); }
}
