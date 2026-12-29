// Every sound is made in code with Web Audio. Browsers start audio only after the first click, tap or key.
import { music } from './score.js';
let part = null; /* the music of the site, js/score.js */
let ctx, hum, out, ui, wind, windGain, rev, uiRev, on = true, hush = false, hidden = false, last = 0, voices = 0;
export const LOUD = .25; /* 29 Dec, the user, twice: half, and half of that again, so that it stays soft with the computer at full volume */
const UI = 1; /* 29 Dec, the user: the scroll and interaction sounds had gone; the quarter above made them too soft to hear, so they have a level of their own */
let far = 1; /* in the section with the name on the walls the sounds of the site drop to a fifth */
const level = () => (on && !hush && !hidden ? .85 : 0);
const set = (tc) => { const t = ctx.currentTime; out.gain.setTargetAtTime(level(), t, tc); ui.gain.setTargetAtTime(level() * far, t, tc); };
export const sound = {
  get on() { return on; },
  get live() { return !!ctx && ctx.state === 'running' && on && !hush; },
  start() {
    if (!ctx) build();
    if (ctx.state !== 'running') ctx.resume();
  },
  toggle() {
    const wasLive = this.live;
    this.start();
    on = !wasLive;
    set(.15);
    return on;
  },
  pause(h) { hidden = h; if (ctx) set(.2); },
  // The showreel has its own music: the site fades out while it is open and fades back in after it, but only if the visitor had it on.
  duck(v) { hush = v; if (ctx) set(v ? .3 : .7); },
  // Soft wooden knock when two 3D objects meet.
  knock(v = .5, size = 1) {
    if (!ok(32)) return;
    v = Math.min(1, v);
    blip('sine', (300 + Math.random() * 160) / size, .5, .11 * v, .13);
    blip('triangle', (1100 + Math.random() * 500) / size, .7, .03 * v, .035);
  },
  // Two like magnets held close: a low hum that rises the nearer they come (v 0 to 1) and dies away by itself.
  magnet(v) {
    if (!this.live) return;
    const t = ctx.currentTime;
    if (!hum) { hum = { o: [1, 1.012, 2.01].map((k) => { const o = ctx.createOscillator(); o.type = k > 2 ? 'triangle' : 'sine'; o.start(); return [o, k]; }), g: ctx.createGain() }; hum.g.gain.value = 0; hum.o.forEach(([o]) => o.connect(hum.g)); hum.g.connect(ui); }
    hum.o.forEach(([o, k]) => o.frequency.setTargetAtTime((64 + v * v * 78) * k, t, .04));
    const g = hum.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.075 * v * v, t, .05); g.setTargetAtTime(0, t + .14, .07);
  },
  // The moment they push each other away: a round, springy "vwomp" and the rustle of iron filings.
  repel(v = 1) {
    if (!ok(0)) return;
    blip('sine', 66, 3.1, .3 * v, .34); blip('triangle', 264, .36, .075 * v, .42, true); blip('sine', 1240, 1.5, .016 * v, .5, true);
    const t = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(1500, t + .4);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.075 * v, t + .025); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
    s.connect(f).connect(g); g.connect(ui); g.connect(uiRev); s.start(t, Math.random()); s.stop(t + .5);
  },
  // Glass against something: a clear, small bell from the same scale as the music.
  ting(v = .5, i = 0) { if (!ok(55)) return; const f = [987.8, 1174.7, 1480, 1760, 1975.5][i % 5]; blip('sine', f, .998, .06 * v, .9, true); blip('sine', f * 2.76, .997, .022 * v, .4, true); },
  // The voice of Mo, the face in the corner (js/mo.js): small slides, [from Hz, to Hz, start, length, loudness].
  chirp(list) {
    if (!this.live) return;
    for (const [f, g, at, len, v = 1] of list) { const t = ctx.currentTime + at, o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(g, t + len); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.055 * v, t + Math.min(.02, len / 3)); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(ui); o.start(t); o.stop(t + len + .02); }
  },
  tick() { if (ok(40)) blip('sine', 1900, .8, .04, .035); },
  click() { if (ok(20)) { blip('sine', 520, .5, .1, .09); blip('triangle', 2100, .6, .03, .03); } },
  // A letter landing: one note of the same chord as the background.
  note(i) { if (ok(10)) blip('sine', [220, 246.9, 293.7, 370, 440, 493.9, 587.3, 740, 880, 987.8][i % 10], .995, .085, .9, true); },
  // A steady clock, in beats of the music.
  beat() { return performance.now() / 1000 / BEAT; },
  // A picture opens (or closes again): a deep hit, a chord of the running bar and air.
  hit(i, go = true) {
    if (!ok(60)) return;
    if (go) { blip('sine', 92, .42, .3, .5); [0, 1, 2].forEach((k) => blip('triangle', [293.7, 370, 440][k], .998, .045, 1.5, true)); }
    this.whoosh(go);
  },
  whoosh(up = true) {
    if (!ok(0)) return;
    const t = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = .9;
    f.frequency.setValueAtTime(up ? 180 : 1400, t); f.frequency.exponentialRampToValueAtTime(up ? 1700 : 160, t + .9);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .35); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    s.connect(f).connect(g); g.connect(ui); g.connect(uiRev); s.start(t); s.stop(t + 1.2);
  },
  // The section with the name on the walls plays the full form of the music (js/score.js).
  stage(st) { if (this.live) part.update(st); },
  flap(pan, near) { if (this.live) part?.flap(pan, near); }, row() { if (this.live) part?.row(); }, line(i) { if (this.live) part?.line(i); }, turn() { if (this.live) part?.turn(); }, drop(p, v, r) { if (this.live) part?.drop(p, v, r); }, burst(p) { if (this.live) part?.burst(p); },
  // Wind follows the scroll speed; the music keeps its place.
  scroll(speed, depth = 0) {
    if (!this.live) return;
    const want = depth > .01 ? .2 : 1; if (want !== far) { far = want; set(.4); }
    const t = ctx.currentTime; part.tick();
    windGain.gain.setTargetAtTime(Math.min(.05, speed * .0011), t, .12);
    wind.frequency.setTargetAtTime(260 + Math.min(1500, speed * 16), t, .15);
  },
};
const BEAT = 60 / 90;
function ok(gap) {
  if (!sound.live) return false;
  const n = performance.now();
  if (gap && n - last < gap) return false;
  last = n; return voices < 24;
}
function blip(type, f, bend, vol, len, wet) {
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * bend, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(ui); if (wet) g.connect(uiRev);
  voices++; o.onended = () => voices--; o.start(t); o.stop(t + len + .02);
}
let buf;
function noise() {
  if (!buf) { buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s;
}
function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const lim = ctx.createDynamicsCompressor(); const half = ctx.createGain(); half.gain.value = LOUD; lim.connect(half).connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = level(); out.connect(lim);
  rev = ctx.createConvolver();
  const n = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .35; rev.connect(rg).connect(out);
  const cap = ctx.createDynamicsCompressor(), loud = ctx.createGain(); loud.gain.value = UI; cap.connect(loud).connect(ctx.destination);
  ui = ctx.createGain(); ui.gain.value = level() * far; ui.connect(cap); uiRev = ctx.createConvolver(); uiRev.buffer = ir; const ug = ctx.createGain(); ug.gain.value = .35; uiRev.connect(ug).connect(ui);
  part = music(ctx, out, rev);
  wind = ctx.createBiquadFilter(); wind.type = 'bandpass'; wind.frequency.value = 300; wind.Q.value = .6;
  windGain = ctx.createGain(); windGain.gain.value = 0;
  const s = noise(); s.connect(wind).connect(windGain).connect(ui); s.start();
}
