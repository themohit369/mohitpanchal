/* The hover of the words in the immersive section (28 Dec 20:30). Its idea is the hover of "Say Hello!" (class Liquid in js/gl.js): the letters are soft and are drawn along by the hand.
   Here they also belong to the walls: under the hand the words are made of keys. A key turns over and shows its other side, white with the letter in blue, and turns back behind the hand.
   Tiles  the keys: which way each one stands and how far it is pulled; used by the words and by the plate with the second line (js/wall.js)
   Words  the lines that stand free in the middle of the window */
import { T, calm } from './gl.js';

const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), val = (value) => ({ value });
const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

export class Tiles {
  /** cols, rows: number of keys; reach: how far the hand turns them; mask: 1 where a key may turn (all if left out). Lengths are counted in keys. */
  constructor(cols, rows, reach, mask) {
    const n = cols * rows; Object.assign(this, { cols, rows, reach, mask, turn: new Float32Array(n), spin: new Float32Array(n), hold: new Float32Array(n), pull: new Float32Array(n * 2), speed: new Float32Array(n * 2), last: null, ring: -1, rest: true, fresh: 0, near: 0, x: 0, y: 0 });
    this.map = new T.DataTexture(new Uint16Array(n * 4), cols, rows, T.RGBAFormat, T.HalfFloatType); this.map.minFilter = this.map.magFilter = T.LinearFilter; this.map.needsUpdate = true;
  }
  /** A click: the keys turn in a ring that runs outwards from here. */
  drop(x, y) { this.ring = 0; this.cx = x; this.cy = y; this.rest = false; }
  /** m: where the hand is, or null. */
  step(dt, m) {
    const { cols, rows, turn, spin, hold, pull, speed, reach, mask } = this, l = m && this.last, lim = (v, a) => Math.max(-a, Math.min(a, v)); this.fresh = 0;
    this.near += ((m ? 1 : 0) - this.near) * (1 - Math.exp(-6 * dt)); if (this.near < .004) this.near = 0; if (m) { const k = this.near < .06 ? 1 : 1 - Math.exp(-12 * dt); this.x += (m.x - this.x) * k; this.y += (m.y - this.y) * k; }
    const dx = l ? lim(m.x - l.x, 2.4) : 0, dy = l ? lim(m.y - l.y, 2.4) : 0, ax = l ? l.x : m?.x, ay = l ? l.y : m?.y, bx = m ? m.x - ax : 0, by = m ? m.y - ay : 0, bb = bx * bx + by * by, moved = m && (!l || bb > 1e-5); this.last = m ? { x: m.x, y: m.y } : null;
    if (this.rest && !m && this.ring < 0) return false;
    if (this.ring >= 0) { this.ring += dt * 34; if (this.ring > Math.hypot(cols, rows)) this.ring = -1; }
    const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n, out = this.map.image.data; let top = 0;
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      const x = c + .5, y = r + .5; if (hold[i] > 0) hold[i] -= dt;
      if (!mask || mask[i]) {
        if (m) { const k = bb ? clamp(((x - ax) * bx + (y - ay) * by) / bb) : 0, q = Math.hypot(x - ax - bx * k, y - ay - by * k); if (q < reach * (.72 + .42 * rnd(i))) { if (hold[i] <= 0 && turn[i] < .2) this.fresh++; hold[i] = .10 + .30 * rnd(i + 77); } }
        if (this.ring >= 0 && Math.abs(Math.hypot(x - this.cx, y - this.cy) - this.ring) < 1.3) { if (hold[i] <= 0) this.fresh++; hold[i] = Math.max(hold[i], .22 + .12 * rnd(i)); }
      }
      const want = hold[i] > 0 ? 1 : 0; for (let s = 0; s < n; s++) { spin[i] += ((want - turn[i]) * 150 - spin[i] * 17) * d; turn[i] += spin[i] * d; }
      /* the pull of the hand, passed on from key to key */
      const a = i * 2, w = c ? a - 2 : a, e = c < cols - 1 ? a + 2 : a, u = r ? a - cols * 2 : a, o = r < rows - 1 ? a + cols * 2 : a, push = moved && (dx || dy) ? Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (reach * reach * .6)) * 5.2 : 0;
      for (let k = 0; k < 2; k++) speed[a + k] += (-52 * pull[a + k] + 60 * (pull[w + k] + pull[e + k] + pull[u + k] + pull[o + k] - 4 * pull[a + k]) - 7.5 * speed[a + k]) * Math.min(dt, .02) + push * (k ? dy : dx);
    }
    for (let i = 0; i < turn.length; i++) { const a = i * 2; for (let k = 0; k < 2; k++) { pull[a + k] = lim(pull[a + k] + speed[a + k] * Math.min(dt, .02), 1.35); top = Math.max(top, Math.abs(pull[a + k]), Math.abs(speed[a + k]) * .1); } top = Math.max(top, Math.abs(turn[i]), Math.abs(spin[i]) * .1); out[i * 4] = T.DataUtils.toHalfFloat(turn[i]); out[i * 4 + 1] = T.DataUtils.toHalfFloat(pull[a]); out[i * 4 + 2] = T.DataUtils.toHalfFloat(pull[a + 1]); }
    this.rest = top < .004 && !m && this.ring < 0; if (this.rest) { turn.fill(0); spin.fill(0); pull.fill(0); speed.fill(0); out.fill(0); } this.map.needsUpdate = true; return true;
  }
  dispose() { this.map.dispose(); }
}

/* One key at the place g (counted in keys): xy = the place of the picture it shows here, z = 0 its front, 1 its back, -1 the gap beside a key that is just turning; w = how directly it faces the eye */
export const KEY = `vec4 key(sampler2D t,vec2 n,vec2 g){vec2 c=clamp(floor(g),vec2(0.),n-1.),q=g-c-.5;float a=texelFetch(t,ivec2(c),0).x;if(abs(a)<.003)return vec4(g,0.,1.);
  float co=cos(a*3.14159265),s=max(abs(co),.03);q.y/=s;if(abs(q.y)>.5)return vec4(g,-1.,s);
  if(co>0.)return vec4(c+.5+q,0.,s);vec2 r=abs(q)-.37;return vec4(c+.5+q,length(max(r,0.))>.10?-1.:1.,s);}`;

export class Words {
  constructor(scene) {
    this.lines = []; this.on = -1; const u = this.u = { a: val(null), keys: val(null), n: val(new T.Vector2(1, 1)), size: val(new T.Vector2(1, 1)), spot: val(new T.Vector3()), seat: val(new T.Vector4()), cell: val(16), op: val(0), reach: val(4) };
    this.mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
      vertexShader: 'uniform vec4 seat;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(seat.xy+position.xy*seat.zw,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D a,keys;uniform vec2 n,size;uniform vec3 spot;uniform float cell,op,reach;${KEY}
        const vec3 white=vec3(1.),blue=vec3(.125,.294,1.),sky=vec3(.66,.75,1.);
        float word(vec2 p){return textureLod(a,p/size,0.).a;}
        void main(){vec2 p=v*size,g=p/cell,to=g-spot.xy,move=texture2D(keys,g/n).yz;float hot=spot.z*exp(-dot(to,to)/(reach*reach*1.4));
          vec2 off=(move+to*.13*hot)*cell;vec4 k=key(keys,n,g);vec3 c;float al;
          if(k.z>.5){float ink=word(k.xy*cell-off);c=mix(white,blue,ink)*mix(.78,1.,k.w);al=1.;}
          else{
            /* a key that stands up throws a soft shadow on the ground */
            vec4 s=key(keys,n,g-vec2(-.10,.20));float sh=s.z>.5?.30*s.w:0.;
            float ink=k.z<-.5?0.:word(k.xy*cell-off),pulled=smoothstep(.05,.7,length(move));
            /* pulled letters leave a light blue trace, as the walls are coloured */
            float tail=pulled>.001&&k.z>-.5?max(word(k.xy*cell-off*.45),word(k.xy*cell-off*1.5))*pulled*.75:0.;
            ink*=mix(.7,1.,k.w);tail*=1.-ink;vec3 f=white*ink+sky*tail;float fa=ink+tail;c=f+vec3(.03,.08,.42)*sh*(1.-fa);al=fa+sh*(1.-fa);}
          gl_FragColor=vec4(c,al)*op;}` }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
  }
  /** Copies a line of the page letter by letter, so that it stands exactly where the page has it. */
  build(i, el, canvas, dpr) {
    const box = canvas.getBoundingClientRect(), css = getComputedStyle(el), F = parseFloat(css.fontSize), cell = F * .15, R = el.getBoundingClientRect(), k = canvas.width / box.width, snap = (x) => Math.round(x * k) / k, m = cell * 4;
    const x0 = snap(R.left - box.left - m), y0 = snap(R.top - box.top - m), cols = Math.ceil((R.width + m * 2) / cell), rows = Math.ceil((R.height + m * 2) / cell), W = snap(cols * cell), H = snap(rows * cell), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.font = `${css.fontWeight} ${F}px ${css.fontFamily}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; const ms = g.measureText('H'), up = ms.fontBoundingBoxAscent, down = ms.fontBoundingBoxDescent, r = document.createRange();
    for (const b of el.children) { const t = b.firstChild; for (let j = 0; j < t.length; j++) { r.setStart(t, j); r.setEnd(t, j + 1); const q = r.getBoundingClientRect(); g.fillText(t.data[j], q.left - box.left - x0, q.top - box.top - y0 + (q.height - up - down) / 2 + up); } }
    /* only keys that touch a letter turn, and their neighbours */
    const s = document.createElement('canvas'), M = 4; s.width = cols * M; s.height = rows * M; const h = s.getContext('2d', { willReadFrequently: true }); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, s.width, s.height); const d = h.getImageData(0, 0, s.width, s.height).data, on = new Uint8Array(cols * rows), mask = new Uint8Array(cols * rows);
    for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (d[(y * s.width + x) * 4 + 3] > 60) on[(y / M | 0) * cols + (x / M | 0)] = 1;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < cols && Y < rows && on[Y * cols + X]) mask[y * cols + x] = 1; }
    const map = new T.CanvasTexture(c); map.generateMipmaps = false; map.minFilter = map.magFilter = T.LinearFilter; map.colorSpace = T.NoColorSpace; map.flipY = false; this.drop(i);
    this.lines[i] = { map, x0, y0, W, H, cell, tiles: new Tiles(cols, rows, 4.1, mask) };
  }
  drop(i) { const l = this.lines[i]; if (l) { l.map.dispose(); l.tiles.dispose(); this.lines[i] = null; } }
  clear() { this.lines.forEach((_, i) => this.drop(i)); this.on = -1; this.mesh.visible = false; }
  /** Line i of the page is to be seen with this strength; answers whether it is drawn here (else the page shows it itself). */
  show(i, el, o, canvas) {
    if (calm || !canvas.clientWidth || document.fonts.status !== 'loaded') return false; const key = canvas.width + 'x' + canvas.height; if (this.key !== key) { this.clear(); this.key = key; }
    if (!this.lines[i]) { if (this.busy && o <= 0) return false; this.busy = true; this.build(i, el, canvas); }
    if (o > 0) { this.on = i; this.u.op.value = o; } else if (this.on === i) { this.on = -1; } return true;
  }
  /** A click at a point of the window (in pixels). */
  hit(x, y) { const l = this.lines[this.on]; if (l) l.tiles.drop((x - l.x0) / l.cell, (y - l.y0) / l.cell); }
  update(dt, w, h, hand) {
    this.busy = false; const l = this.lines[this.on], u = this.u; this.mesh.visible = !!l; if (!l) return 0; const t = l.tiles, far = t.reach + 1, x = hand ? (hand.x - l.x0) / l.cell : 0, y = hand ? (hand.y - l.y0) / l.cell : 0, in1 = hand && x > -far && y > -far && x < t.cols + far && y < t.rows + far;
    t.step(dt, in1 ? { x, y } : null); u.a.value = l.map; u.keys.value = t.map; u.n.value.set(t.cols, t.rows); u.size.value.set(l.W, l.H); u.cell.value = l.cell; u.reach.value = t.reach; u.spot.value.set(t.x, t.y, t.near);
    u.seat.value.set((l.x0 + l.W / 2) / w * 2 - 1, 1 - (l.y0 + l.H / 2) / h * 2, l.W / w, l.H / h); return t.fresh;
  }
  dispose() { this.clear(); }
}
