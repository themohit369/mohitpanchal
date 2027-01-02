/* The music of the site (2 Jan 2027 02:52, the user: the sound pricks the ears, calm and peaceful instead): warm low pads that breathe in and out, a low bass, a few round plucked notes; almost nothing above 1.2 kHz.
   audio/site.mp3 is its quiet form, 64 s, and runs in the background. In the section with the name on the walls four slightly fuller forms take over, one for each place.
   All of them run on one clock, so they melt into each other in time. Made in numbers by us (lusion-trial/sound/soft/soft.py); each file has .2 s of the round before and after it, so it joins without a gap. */
const BAR = 60 / 90 * 4, STEP = BAR / 16, PRE = .2, LEN = { site: 24 * BAR, s2: 8 * BAR, s3: 8 * BAR, s4: 8 * BAR, s5: 8 * BAR }, PLACES = ['s2', 's3', 's4', 's5'];
/* 28 Dec 23:39: in the section the music was far too loud. Each place now lies a little below the background music, and the four are equally loud (their recordings are not). */
const SOFT = [.30, .30, .30, .30];
const CH = [[57, 62, 64, 66, 69], [57, 62, 64, 69, 71], [59, 62, 64, 66, 69], [57, 59, 62, 66, 69]] /* five-note scale of D: every one of them goes with every bar */;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), semi = (n) => 2 ** (n / 12);
export function music(ctx, out, rev) {
  const now = () => ctx.currentTime, G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }, bufs = {}, asked = {}, on = {};
  const ice = ctx.createBiquadFilter(); ice.type = 'lowpass'; ice.frequency.value = 260; ice.Q.value = .7; const all = G(0, out); ice.connect(all); const wet = G(.3, rev), fx = G(.32, ice); fx.connect(wet); /* the stone muffles what is inside it */
  let zero = -1, seen = -9, grow = 0, run = 0, lastRow = 0, lastDrop = 0, lastFlap = 0;
  const load = (n) => asked[n] ||= fetch(new URL(`../audio/${n}.mp3?v=2`, import.meta.url)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((y, x) => ctx.decodeAudioData(b, y, x))).then((b) => { bufs[n] = b; }).catch(() => { setTimeout(() => { asked[n] = null; }, 20000); });
  const loop = (n, v, tc) => {
    if (!bufs[n]) { load(n); return; } let p = on[n];
    if (!p) { if (v < .004) return; if (zero < 0) zero = now() + .05; const t = now() + .05, s = ctx.createBufferSource(), g = G(0, n === 'site' ? out : ice); s.buffer = bufs[n]; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + LEN[n]; s.connect(g); s.start(t, PRE + Math.max(0, t - zero) % LEN[n]); p = on[n] = { s, g, v: -1, last: 0 }; }
    if (v > .004) p.last = now(); else if (n !== 'site' && now() - p.last > 4) { p.s.stop(); p.g.disconnect(); delete on[n]; return; }
    if (Math.abs(p.v - v) > .002) { p.v = v; p.g.gain.setTargetAtTime(v, now(), tc); }
  };
  const one = (n, at, v, rate = 1, pan = 0) => { if (!bufs[n]) { load(n); return; } const s = ctx.createBufferSource(), p = ctx.createStereoPanner(); s.buffer = bufs[n]; s.playbackRate.value = rate; p.pan.value = clamp(pan, -1, 1); s.connect(G(v, p)); p.connect(fx); s.start(Math.max(at, now())); };
  const chord = () => CH[zero < 0 ? 0 : Math.floor(Math.max(0, now() - zero) / (2 * BAR)) % 4], next = () => (zero < 0 ? now() : zero + Math.ceil((now() - zero) / STEP) * STEP);
  const harp = (at, note, v, pan) => one('harp', at, v, semi(note - 74), pan), bell = (at, note, v, pan) => one('bell', at, v, semi(note - 86), pan);
  /* a small wooden clack for the strips that turn over */
  const wood = (() => { const R = ctx.sampleRate, n = Math.round(R * .07), b = ctx.createBuffer(1, n, R), d = b.getChannelData(0); let a = 0, c = 0; for (let i = 0; i < n; i++) { const t = i / R, y = (Math.random() * 2 - 1) * Math.exp(-t * 420) + 2 * .98 * Math.cos(Math.PI * 2 * 430 / R) * a - .9604 * c; c = a; a = y; d[i] = y * .3 * Math.exp(-t * 45); } bufs.wood = b; return 1; })();
  return {
    /** Every picture: in the section the background music stays at a fifth of its level (29 Dec, the user). */
    tick() { const t = now(), own = t - seen < .4; loop('site', 1.25 * (1 - (own ? .8 * clamp(grow * 3) : 0)), own ? .35 : 2.5); if (!own) for (const n of PLACES) if (on[n]) loop(n, 0, .3); },
    /** g: how much of each place there is; grow: how far the stone is open; speed: of the scrolling; back: on the way back. */
    update(st) {
      const t = now(), o = clamp(st.grow), [a, b, d, e] = st.g; seen = t; grow = o; PLACES.forEach(load); load('hit'); load('harp'); load('bell');
      all.gain.cancelScheduledValues(t); all.gain.setTargetAtTime(o <= .004 ? 0 : .3 + .7 * o, t, .12); all.gain.setTargetAtTime(0, t + .4, .3); /* not called any more: it dies away by itself */
      ice.frequency.setTargetAtTime(Math.min(18000, 240 * 75 ** o), t, .07);
      const q = o > .004 ? [d, st.back ? a + b : a, st.back ? 0 : b, e] : [0, 0, 0, 0]; PLACES.forEach((n, i) => loop(n, Math.sqrt(clamp(q[i])) * SOFT[i], .3));
    },
    flap(pan, near) { const t = now(); lastFlap = Math.max(t, lastFlap + .013); if (lastFlap < t + .2) one('wood', lastFlap, .035 + .08 * near, .8 + Math.random() * .6, pan); },
    row() { const at = next(); if (at < lastRow + STEP * .9) return; lastRow = at; run++; harp(at, chord()[run % 5] + 12, .16, run & 1 ? .5 : -.5); },
    line() { const at = next(), c = chord(); [0, 2, 4].forEach((k, n) => { harp(at + n * STEP, c[k] + 12, .34, (n - 1) * .4); }); bell(at + 3 * STEP, c[4] + 12, .16, 0); },
    drop(pan, v, r) { const t = now(); if (t < lastDrop + .06) return; lastDrop = t; const c = chord(), k = clamp(Math.floor((.20 - r) / .027), 0, 4); if (r > .15) harp(t, c[k], .10 + .34 * v, pan * .8); else bell(t, c[k] + 12, .05 + .20 * v, pan * .8); },
    burst(pan = 0) { const t = now(); one('hit', t, .45, 1); chord().forEach((x, i) => harp(t + i * STEP / 2, x + 12, .3 - i * .03, clamp(pan + (i - 2) * .4, -1, 1))); },
    turn() { one('hit', now(), .8); },
  };
}
