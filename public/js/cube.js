/* The 404 page: a blue glass 4, a real glass cube with its colours inside, an orange glass 4, on plain white, and hundreds of small coloured things that fall on them (heap.js). A 4 can be turned by hand: what lies in it falls out. The cube is small and grows while somebody plays with it. The cube mixes itself up in front of the visitor by only a few turns, so it can really be solved.
   `trail` always holds the turns that lead from solved to the present state: its length is the "twists to go", its last turn undone is the hint. */
import { T, View, calm } from './gl.js';
import { sound } from './sound.js';
import { block, crystal, four } from './crystal.js';
import { Heap, outside } from './heap.js';

const LEVELS = [3, 5, 8, 20], BEST = 'cube-best';
const REST = .6, SPREAD = .88; // size of the cube while nobody plays; how far the 4s step aside for the big one, in cube edges
const TINT = [[4.6, 2.7, .1], [0, 2.9, 5.2]]; // what the glass of each 4 swallows: blue is left, orange is left
const FACE = { '0,1,0': 0xf4f6ff, '0,-1,0': 0xffb300, '0,0,1': 0xff3d10, '0,0,-1': 0xf2559f, '1,0,0': 0x1238ff, '-1,0,0': 0x009a62 }, SIDES = ['1,0,0', '-1,0,0', '0,1,0', '0,-1,0', '0,0,1', '0,0,-1'];
const AX = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)], Q = Math.PI / 2;
const KEYS = { r: [0, 1, -1], l: [0, -1, 1], u: [1, 1, -1], d: [1, -1, 1], f: [2, 1, -1], b: [2, -1, 1] };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const n2 = (n) => `${n} ${n === 1 ? 'twist' : 'twists'}`;
const clock = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); return s < 60 ? `${s} second${s > 1 ? 's' : ''}` : `${Math.floor(s / 60)} min ${s % 60} s`; };

export const lostPage = (home, work) => `<section class="lost"><h1 class="sr">404, page not found</h1>
  <div class="lo-n" aria-hidden="true"><b>4</b><i></i><b>4</b></div>
  <canvas class="lo-c" tabindex="0" role="application" aria-label="Rubik's cube. Keys U, D, L, R, F and B turn a side, with Shift the other way. Arrow keys turn the whole cube."></canvas>
  <div class="lo-t"><p class="lo-e">Page not found</p><p class="lo-w" role="status"></p><ol class="lo-p" aria-hidden="true"></ol><p class="lo-h">Drag a row to twist it. Flip a 4 to empty it.</p></div>
  <div class="lo-b"><div class="lo-a"><button type="button" class="pill dark" data-a="hint">Show me the move</button><button type="button" class="pill dark" data-a="solve">Solve it for me</button><button type="button" class="pill go" data-a="next" hidden></button></div><div class="lo-l">${home}${work}</div></div>
  <button type="button" class="lo-s" data-a="sound"></button></section>`;

export class Cube extends View {
  constructor(host) {
    super(host.querySelector('.lo-c'), 24); this.host = host; this.$ = (s) => host.querySelector(s);
    this.dpr = Math.min(devicePixelRatio || 1, 1.75); this.level = 0; this.mode = 'intro'; this.queue = []; this.trail = []; this.now = null; this.grip = null; this.spin = null; this.look = { yaw: -.62, pitch: .5, x: -.62, y: .5 }; this.pop = calm ? 1 : 0; this.jump = 0; this.idle = 0; this.t = 0; this.ptr = null; this.big = 0; this.touch = 0; this.helped = false;
    this.build(); this.wire(); this.pips(); this.say('This page got mixed up.'); this.speaker();
    this.later(calm ? 100 : 1300, () => this.mix());
  }
  later(ms, f) { const id = setTimeout(() => { if (!this.gone) f(); }, ms); (this.ids ||= []).push(id); }
  dispose() { this.gone = true; this.ids?.forEach(clearTimeout); this.off?.(); super.dispose(); }

  build() {
    this.root = new T.Group(); this.pivot = new T.Group(); this.root.add(this.pivot); this.scene.add(this.root); this.pieces = [];
    const body = block(), rgb = (h) => [h >> 16, h >> 8 & 255, h & 255].map((v) => v / 255);
    this.heap = new Heap(this.scene); const hull = new T.BoxGeometry(1.2, 1.6, .36); this.fours = [0, 1].map((i) => { const m = new T.Mesh(hull, four(TINT[i])); m.userData = { i, a: 0, w: 0, free: -9 }; this.scene.add(m); return m; });
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      const g = new T.Group(), own = SIDES.map((k) => { const n = k.split(',').map(Number); return n[0] * x + n[1] * y + n[2] * z > .5 ? rgb(FACE[k]) : null; }), m = new T.Mesh(body, crystal(own)); m.userData.piece = g; g.add(m); g.position.set(x, y, z); g.userData = { faces: [], home: [x, y, z] };
      for (const k in FACE) {
        const n = new T.Vector3(...k.split(',').map(Number)); if (n.dot(g.position) < .5) continue;
        g.userData.faces.push({ n, k });
        if (k === '0,1,0' && !x && !z) { const map = new T.TextureLoader().load('/img/mark.webp'); map.colorSpace = T.SRGBColorSpace; const l = new T.Mesh(new T.PlaneGeometry(.52, .407), new T.MeshBasicMaterial({ map, transparent: true })); l.rotation.set(-Q, 0, .62); l.position.set(0, .495, 0); g.add(l); }
      }
      this.root.add(g); this.pieces.push(g);
    }
  }

  /* ---------- turning ---------- */
  row(ax, lay) { return this.pieces.filter((p) => Math.round(p.position.getComponent(ax)) === lay); }
  take(ax, lay) { this.pivot.rotation.set(0, 0, 0); this.pivot.updateMatrixWorld(); this.held = this.row(ax, lay); this.held.forEach((p) => this.pivot.attach(p)); }
  aim(ax, a) { this.pivot.quaternion.setFromAxisAngle(AX[ax], a); }
  drop() {
    this.pivot.updateMatrixWorld(); this.held.forEach((p) => {
      this.root.attach(p); p.position.set(...p.position.toArray().map(Math.round)); p.scale.setScalar(1);
      const m = new T.Matrix4().makeRotationFromQuaternion(p.quaternion); m.elements = m.elements.map(Math.round); p.quaternion.setFromRotationMatrix(m);
    }); this.held = null; this.pivot.rotation.set(0, 0, 0);
  }
  /** Finishes a turn: q quarter turns of one row. */
  done(ax, lay, q, who) {
    this.drop(); q = ((q % 4) + 4) % 4; if (!q) return; const was = this.trail.length;
    let i = this.trail.length - 1; while (i >= 0 && this.trail[i].ax === ax && this.trail[i].lay !== lay) i--;
    const last = this.trail[i];
    if (last && last.ax === ax && last.lay === lay) { last.q = (last.q + q) % 4; if (!last.q) this.trail.splice(i, 1); } else this.trail.push({ ax, lay, q });
    if (this.whole()) this.trail = [];
    const n = this.trail.length; sound.knock(.8, .8); this.pips();
    if (who !== 'me' && who !== 'help') return;
    if (!n) return this.won(who === 'help'); if (who === 'help') return;
    this.count++; this.idle = 0; sound.note(clamp(this.goal - n, 0, 9));
    if (n < was) this.say(n === 1 ? 'One twist left. Don’t stop now.' : `Yes. ${n2(n)} to go.`);
    else if (n > was) this.say(`Other way. ${n2(n)} to go.`);
    else this.say(`Keep turning that row. ${n2(n)} to go.`);
  }
  whole() {
    const seen = {}; for (const p of this.pieces) for (const f of p.userData.faces) { const w = f.n.clone().applyQuaternion(p.quaternion), k = w.toArray().map(Math.round).join(); if (seen[k] && seen[k] !== f.k) return false; seen[k] = f.k; } return true;
  }
  back() { const m = this.trail[this.trail.length - 1]; return m && { ax: m.ax, lay: m.lay, q: m.q === 1 ? -1 : m.q === 3 ? 1 : 2 }; }

  /* ---------- the game ---------- */
  mix() {
    const N = this.goal = LEVELS[this.level]; this.mode = 'mix'; this.helped = false; this.count = 0; let ax = -1; this.act('');
    for (let i = 0; i < N; i++) { let a; do a = Math.floor(Math.random() * 3); while (a === ax); ax = a; this.queue.push({ ax, lay: this.level < 2 ? 1 : Math.random() < .6 ? 1 : -1, q: Math.random() < .5 ? 1 : -1, ms: N > 8 ? 130 : 430, who: 'mix' }); }
    this.queue.push({ then: () => { this.mode = 'play'; this.idle = 0; this.start = 0; this.act('play'); this.say(N === 3 ? 'Only 3 twists. You can fix this.' : N === 20 ? 'Fully mixed. Nobody has to know if you give up.' : `${N} twists this time. Same cube, you know it now.`); } });
  }
  won(help) {
    this.mode = 'won'; this.grip = null; this.jump = calm ? 0 : 1; const ms = performance.now() - (this.start || performance.now()); this.host.classList.add('won'); this.heap.kick(this.spot[0], this.spot[1], 9, 7);
    [0, 2, 4, 6, 8].forEach((k, i) => this.later(i * 90, () => sound.note(k))); this.later(60, () => sound.hit?.(0));
    if (help) { this.say('Fixed. But that was me, not you.'); this.next('My turn', this.level); return; }
    let best = {}; try { best = JSON.parse(localStorage[BEST] || '{}'); } catch { /* storage may be closed */ }
    const old = best[this.goal]; if (!old || ms < old) { best[this.goal] = Math.round(ms); try { localStorage[BEST] = JSON.stringify(best); } catch { /* fine without it */ } }
    this.say(old && ms < old ? `Fixed in ${clock(ms)}. Your new best.` : `You fixed it in ${clock(ms)}.`);
    const l = Math.min(this.level + 1, LEVELS.length - 1); this.next(l === this.level ? 'Mix it again' : l === 3 ? 'Give me a real one' : `Now try ${LEVELS[l]} twists`, l);
  }
  next(label, level) { this.to = level; this.act('next'); const b = this.$('[data-a=next]'); b.textContent = label; }
  again() { this.level = this.to; this.goal = LEVELS[this.level]; this.host.classList.remove('won'); this.say('Mixing…'); this.trail = []; this.pips(); this.later(calm ? 50 : 500, () => this.mix()); }
  help() { this.mode = 'help'; this.act(''); this.say('Fine. Watch closely.'); this.trail.slice().reverse().forEach((m) => this.queue.push({ ax: m.ax, lay: m.lay, q: m.q === 1 ? -1 : m.q === 3 ? 1 : 2, ms: 430, who: 'help' })); }
  hint(tell) {
    const m = this.back(); if (!m || this.now || this.grip) return; this.idle = 0; if (tell) this.say(m.q === 2 ? 'Turn the moving row twice.' : 'Turn the moving row the way it moves.');
    this.now = { ...m, nudge: true, t: 0, ms: tell ? 1700 : 800, size: tell ? .5 : .2, beats: tell ? 2 : 1 }; this.take(m.ax, m.lay);
  }
  say(t) { this.text = t; this.$('.lo-w').textContent = t; }
  act(k) { this.host.querySelectorAll('.lo-a button').forEach((b) => { b.hidden = k === 'next' ? b.dataset.a !== 'next' : b.dataset.a === 'next'; b.disabled = !k; }); }
  pips() { const N = this.goal || LEVELS[this.level], left = this.trail.length, all = Math.max(N, left); this.$('.lo-p').innerHTML = Array.from({ length: all }, (_, i) => `<li class="${i < all - left ? 'on' : ''}"></li>`).join(''); }
  speaker() { this.$('.lo-s').textContent = sound.live ? 'Sound on' : 'Sound off'; }

  /* ---------- hands ---------- */
  ray(e) {
    const r = this.canvas.getBoundingClientRect(), v = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), c = new T.Raycaster(); c.setFromCamera(v, this.camera);
    const hit = c.intersectObjects(this.pieces, true)[0]; if (!hit) return null;
    const p = this.root.worldToLocal(hit.point.clone()), a = p.toArray().map(Math.abs), ax = a.indexOf(Math.max(...a)), n = new T.Vector3().setComponent(ax, Math.sign(p.getComponent(ax)));
    return { p, n, ax, cell: p.toArray().map((q) => clamp(Math.round(q), -1, 1)) };
  }
  /** A place on the screen in cube edges, and the 4 that is there. */
  spotAt(x, y) { return [(x - this.w / 2) / this.unit, (this.h / 2 - y) / this.unit]; }
  fourAt(P, slack) { return this.fours.find((m) => { const u = m.userData, X = P[0] - m.position.x, Y = P[1] - m.position.y, c = Math.cos(u.a), s = Math.sin(u.a), z = m.scale.x; return outside((X * c + Y * s) / z, (Y * c - X * s) / z) * z < slack; }); }
  flat(p) { const v = this.root.localToWorld(p.clone()).project(this.camera); return [v.x * this.w / 2, -v.y * this.h / 2]; }
  wire() {
    const c = this.canvas, h = this.host;
    c.addEventListener('pointerdown', (e) => {
      if (e.button || this.grip) return; c.setPointerCapture(e.pointerId); this.idle = 0; const b = c.getBoundingClientRect(), P = this.spotAt(e.clientX - b.left, e.clientY - b.top), far = Math.hypot(P[0] - this.spot[0], P[1] - this.spot[1]), four = far > 1.6 * (REST + (1 - REST) * this.big) && this.fourAt(P, e.pointerType === 'mouse' ? .12 : .3); if (!four && far < 2.6) this.touch = this.t; const hit = !four && this.mode === 'play' && !(this.now && !this.now.nudge) ? this.ray(e) : null;
      if (hit && this.now) { this.drop(); this.now = null; }
      const turn = (x, y) => Math.atan2(y - four.position.y, x - four.position.x); if (four) four.userData.to = four.userData.a;
      this.grip = { id: e.pointerId, four, turn, last: four && turn(...P), free: !four && !hit && far > 3.2, x: e.clientX, y: e.clientY, hit, yaw: this.look.x, pitch: this.look.y, a: 0, v: 0, at: performance.now() }; h.classList.add('grab');
    });
    c.addEventListener('pointermove', (e) => {
      const g = this.grip; if (!g || g.id !== e.pointerId) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (g.free) return;
      if (g.four) { const b = c.getBoundingClientRect(), a = g.turn(...this.spotAt(e.clientX - b.left, e.clientY - b.top)); g.four.userData.to += Math.atan2(Math.sin(a - g.last), Math.cos(a - g.last)); g.last = a; return; }
      if (!g.hit) { this.look.x = g.yaw + dx * .008; this.look.y = clamp(g.pitch + dy * .008, -1.2, 1.2); return; }
      if (g.ax === undefined) {
        if (Math.hypot(dx, dy) < 7) return; let best = 0; const o = this.flat(g.hit.p);
        for (let t = 0; t < 3; t++) if (t !== g.hit.ax) {
          const q = this.flat(g.hit.p.clone().addScaledVector(AX[t], .3)), s = [(q[0] - o[0]) / .3, (q[1] - o[1]) / .3], len = Math.hypot(...s) || 1, f = Math.abs(dx * s[0] + dy * s[1]) / len;
          if (f > best) { best = f; const a = new T.Vector3().crossVectors(g.hit.n, AX[t]), ax = 3 - t - g.hit.ax; g.ax = ax; g.sign = Math.sign(a.getComponent(ax)); g.dir = [s[0] / len, s[1] / len]; g.len = len; g.lay = g.hit.cell[ax]; }
        }
        if (g.ax === undefined) return; this.take(g.ax, g.lay); if (!this.start) this.start = performance.now(); sound.tick();
      }
      const a = g.sign * (dx * g.dir[0] + dy * g.dir[1]) / g.len / 1.35, now = performance.now(); g.v = g.v * .6 + (a - g.a) / Math.max(1, now - g.at) * .4; g.at = now; g.a = a; this.aim(g.ax, a);
    });
    const up = (e) => {
      const g = this.grip; if (!g || g.id !== e.pointerId) return; this.grip = null; if (g.four) { g.four.userData.free = this.t; g.four.userData.a %= Math.PI * 2; } else if (!g.free) this.touch = this.t; h.classList.remove('grab'); if (g.ax === undefined) return;
      const fast = performance.now() - g.at < 80 ? g.v * 160 : 0; let q = Math.round((g.a + fast) / Q); if (!q && Math.abs(g.a) > .38) q = Math.sign(g.a); if (e.type !== 'pointerup') q = 0;
      this.now = { ax: g.ax, lay: g.lay, q, from: g.a, t: 0, ms: 90 + Math.abs(q * Q - g.a) * 150, who: 'me' };
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => c.addEventListener(n, up));
    c.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; const k = KEYS[e.key.toLowerCase()], o = { ArrowLeft: [-.4, 0], ArrowRight: [.4, 0], ArrowUp: [0, -.3], ArrowDown: [0, .3] }[e.key];
      if (o) { e.preventDefault(); this.look.x += o[0]; this.look.y = clamp(this.look.y + o[1], -1.2, 1.2); }
      if (k && this.mode === 'play' && !this.queue.length) { if (!this.start) this.start = performance.now(); this.queue.push({ ax: k[0], lay: k[1], q: e.shiftKey ? -k[2] : k[2], ms: 260, who: 'me' }); }
    });
    h.addEventListener('pointermove', (e) => { const r = h.getBoundingClientRect(); this.ptr = e.pointerType === 'mouse' || this.grip ? [e.clientX - r.left, e.clientY - r.top] : null; }); ['pointerup', 'pointercancel'].forEach((n) => h.addEventListener(n, (e) => { if (e.pointerType !== 'mouse') this.ptr = null; })); h.addEventListener('pointerleave', () => { this.ptr = null; });
    h.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; if (a !== 'sound') sound.click();
      if (a === 'hint') this.hint(true); if (a === 'solve') this.help(); if (a === 'next') this.again(); if (a === 'sound') document.querySelector('#snd').click(); this.speaker();
    });
    /* on the way out: a last word from the cube */
    h.querySelectorAll('.lo-l a').forEach((a) => {
      a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.mode === 'play') this.$('.lo-w').textContent = `Leaving with ${n2(this.trail.length)} to go?`; });
      a.addEventListener('pointerleave', () => { this.$('.lo-w').textContent = this.text; });
    });
    const sp = () => setTimeout(() => this.speaker(), 120); ['pointerup', 'keyup'].forEach((n) => addEventListener(n, sp)); this.off = () => ['pointerup', 'keyup'].forEach((n) => removeEventListener(n, sp));
  }

  /* ---------- picture ---------- */
  resize() {
    const r = this.canvas.getBoundingClientRect(), i = this.$('.lo-n i').getBoundingClientRect(), small = this.w < 821, unit = this.unit = small ? Math.min(this.w * .15, this.h * .075) : Math.min(this.w * .0575, this.h * .1144); this.cx = i.left - r.left + i.width / 2; this.cy = i.top - r.top + i.height / 2;
    this.camera.position.set(0, 0, this.h / (2 * unit * Math.tan(this.camera.fov * Math.PI / 360))); this.spot = [(this.cx - this.w / 2) / unit, (this.h / 2 - this.cy) / unit]; this.root.position.set(...this.spot, 0); this.root.updateMatrixWorld();
    this.heap.fit(this.w / unit / 2, this.h / unit / 2, this.camera.position.z);
    const f = parseFloat(getComputedStyle(this.$('.lo-n b')).fontSize) / unit; this.fours.forEach((m, n) => { const b = this.host.querySelectorAll('.lo-n b')[n].getBoundingClientRect(); m.scale.setScalar(f / 2); m.material.uniforms.px.value = 2.4 / (f * unit); m.userData.at = [(b.left - r.left + b.width / 2 - this.w / 2) / unit, (this.h / 2 - (b.top - r.top + b.height / 2)) / unit]; });
  }
  /** Somebody plays: a hand on the cube, the mouse over it, a finger a moment ago, or the cube shows a move. */
  busy() {
    const g = this.grip; if (g?.four || g?.free) return false; if (g || this.mode === 'help' || (this.now && this.now.beats === 2) || (this.touch && this.t - this.touch < 3)) return true;
    return !!this.ptr && Math.hypot(this.ptr[0] - this.cx, this.ptr[1] - this.cy) < this.unit * 2.3 * (REST + (1 - REST) * this.big);
  }
  update(dt, t) {
    /* a slow machine gets fewer pixels, not fewer frames */
    this.slow = (this.slow || 0) * .97 + dt * .03; if (this.slow > .026 && this.dpr > .9) { this.dpr = Math.max(.9, this.dpr * .8); this.slow = 0; this.fit(); }
    dt = Math.min(dt, .05); this.t = t; const L = this.look, k = 1 - Math.exp(-9 * dt);
    if (!this.now && !this.grip && this.queue.length) { const m = this.queue.shift(); if (m.then) m.then(); else { this.now = { ...m, from: 0, t: 0 }; this.take(m.ax, m.lay); } }
    const m = this.now;
    if (m) {
      m.t += dt * 1000; const p = clamp(m.t / m.ms);
      if (m.nudge) { this.aim(m.ax, Math.sin(p * Math.PI * m.beats) ** 2 * m.size * Math.sign(m.q)); if (p === 1) { this.now = null; this.drop(); } }
      else { this.aim(m.ax, m.from + (m.q * Q - m.from) * (m.who === 'me' ? 1 - (1 - p) ** 3 : ease(p))); if (p === 1) { this.now = null; this.done(m.ax, m.lay, m.q, m.who); } }
    }
    if (this.mode === 'play' && !m && !this.grip && !calm) { this.idle += dt; if (this.idle > 6) this.hint(false); }
    this.pop += (1 - this.pop) * (1 - Math.exp(-5 * dt)); if (this.jump) this.jump = Math.max(0, this.jump - dt / 1.5);
    const j = this.jump ? 1 - this.jump : 0, e = ease(j), s = calm ? 0 : 1; L.yaw += (L.x - L.yaw) * k; L.pitch += (L.y - L.pitch) * k;
    const px = this.ptr && !this.grip ? (this.ptr[0] / this.w - .5) * .22 : 0, py = this.ptr && !this.grip ? (this.ptr[1] / this.h - .5) * .16 : 0; this.sx = (this.sx || 0) + (px - (this.sx || 0)) * k * .5; this.sy = (this.sy || 0) + (py - (this.sy || 0)) * k * .5;
    this.root.rotation.set(L.pitch + (this.sy + Math.sin(t * .9) * .025) * s, L.yaw + (this.sx + Math.sin(t * .7) * .04) * s + e * Math.PI * 2 + (1 - this.pop) * -3, 0, 'XYZ');
    this.root.position.set(this.spot[0], this.spot[1] + Math.sin(j * Math.PI) * .9 + Math.sin(t * 1.2) * .03 * s, 0); this.big += ((this.busy() ? 1 : 0) - this.big) * (calm ? 1 : 1 - Math.exp(-7 * dt)); this.root.scale.setScalar(.001 + this.pop * (REST + (1 - REST) * this.big));
    this.root.updateMatrixWorld();
    /* the 4s hang like heavy glass: a hand turns them, the passing mouse nudges them, and they swing back upright a moment after they are let go */
    const g = this.grip, P = this.ptr && this.spotAt(...this.ptr), was = this.before, way = P && was && dt ? [(P[0] - was[0]) / dt, (P[1] - was[1]) / dt] : [0, 0]; this.before = P; const now = P && !g && this.fourAt(P, .3);
    const solid = this.fours.map((m) => {
      const u = m.userData, hop = Math.sin(clamp(j * 1.5 - u.i * .2) * Math.PI), x = u.at[0] + (u.i ? 1 : -1) * SPREAD * this.big, y = u.at[1] + hop * .5;
      if (g?.four === m) u.w = clamp((u.to - u.a) * 16, -9, 9);
      else {
        const spring = t - u.free > .9 ? 24 : 0; u.w += (-Math.atan2(Math.sin(u.a), Math.cos(u.a)) * spring - u.w * (spring ? 6 : 1.5)) * dt;
        if (now === m) { const X = P[0] - x, Y = P[1] - y, turn = clamp((X * way[1] - Y * way[0]) / (X * X + Y * Y + .5), -5, 5); if (Math.abs(turn) > Math.abs(u.w)) u.w += (turn * .6 - u.w) * (1 - Math.exp(-10 * dt)); }
      }
      u.a += u.w * dt; m.rotation.set(0, Math.sin(t * .6 + u.i * 3) * .12 * s, u.a); m.position.set(x, y, 0); return { x, y, a: u.a, s: m.scale.x };
    });
    const e2 = this.root.matrixWorld.elements, z = this.root.scale.x, hand = P && !(g && !g.free) ? P : null;
    this.heap.step(dt, hand, { x: this.root.position.x, y: this.root.position.y, half: 1.48 * z, m: [0, 1, 2, 4, 5, 6, 8, 9, 10].map((k) => e2[k] / z) }, solid);
  }
}
