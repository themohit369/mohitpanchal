/* A small picture of the page as it looks right now below one spot, for the glass stone to bend.
   Browsers do not hand out pictures of a page, so this draws it again: grounds, pictures, canvases and words, each where it stands in this frame. */
const SKIP = '#rock,#water,#dock,#top,.brand,#rail,#load,#menu,#wipe,#drag,#fig,#sr1,dialog,script,style,.sr,[hidden]';
const clear = (c) => c === 'transparent' || /,\s*0\)$/.test(c);

export class Pane {
  constructor(size) { this.c = document.createElement('canvas'); this.c.width = this.c.height = size; this.g = this.c.getContext('2d', { alpha: false }); this.list = []; this.due = 0; this.wait = .3; /* how often the list of things nearby is made anew (seconds) */ this.far = 700; /* how far around the spot the list reaches (px) */ this.words = new WeakMap(); this.range = document.createRange(); }
  size(n) { this.c.width = this.c.height = n; }
  /** Rounded, clipping boxes an element sits in. */
  boxes(e, root) { const o = []; for (let p = e; p && p !== root; p = p.parentElement) { const s = getComputedStyle(p); if (p === e ? /^(IMG|VIDEO|CANVAS)$/.test(p.tagName) && parseFloat(s.borderTopLeftRadius) : s.overflowX !== 'visible' || s.overflowY !== 'visible') o.push([p, s]); } return o; }
  gather(x, y) {
    const FAR = this.far, near = (r) => r.width && r.height && r.right > x - FAR && r.left < x + FAR && r.bottom > y - FAR && r.top < y + FAR, out = [];
    const walk = (e, fade, z) => {
      if (e.matches(SKIP)) return; const s = getComputedStyle(e); if (s.display === 'none') return; const chain = s.opacity === '1' ? fade : [...fade, s]; const contents = s.display === 'contents';
      if (s.position !== 'static' && s.zIndex !== 'auto') z = [...z, +s.zIndex]; const r = e.getBoundingClientRect();
      if (!contents && near(r) && s.visibility !== 'hidden') {
        if (!clear(s.backgroundColor)) out.push({ e, s, fade: chain, z, kind: 0 });
        if (/^(IMG|VIDEO|CANVAS)$/.test(e.tagName)) out.push({ e, s, fade: chain, z, kind: 1 });
        for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) out.push({ e, s, fade: chain, z, kind: 2, n });
      }
      if (s.overflowX === 'visible' || contents || near(r)) for (const k of e.children) walk(k, chain, z);
    };
    for (const e of document.body.children) walk(e, [], []);
    out.forEach((o, i) => { o.i = i; o.clip = this.boxes(o.e, document.body); });
    this.list = out.sort((a, b) => { for (let i = 0; i < Math.max(a.z.length, b.z.length); i++) { const d = (a.z[i] || 0) - (b.z[i] || 0); if (d) return d; } return a.i - b.i; });
  }
  split(n) { let w = this.words.get(n); if (!w || w.text !== n.data) { w = { text: n.data, at: [...n.data.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length, m[0]]) }; this.words.set(n, w); } return w.at; }
  shape(r, s) { const g = this.g, k = Math.min(r.width, r.height) / 2, R = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => Math.min(k, (parseFloat(v) || 0) * (v.includes('%') ? r.width / 100 : 1))); g.beginPath(); if (g.roundRect) g.roundRect(r.left, r.top, r.width, r.height, R); else g.rect(r.left, r.top, r.width, r.height); }
  /** Draws the square of the given width around x, y (px in the window). */
  draw(x, y, span, t) {
    if (t > this.due || t < this.due - 2) { this.due = t + this.wait; this.gather(x, y); }
    const g = this.g, k = this.c.width / span, X = x - span / 2, Y = y - span / 2, hit = (r) => r.width && r.height && r.right > X && r.left < X + span && r.bottom > Y && r.top < Y + span;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const bg = getComputedStyle(document.body).backgroundColor; g.fillStyle = clear(bg) ? '#fff' : bg; g.fillRect(0, 0, this.c.width, this.c.width);
    for (const o of this.list) {
      if (!o.e.isConnected || this.bare && o.kind) continue; const r = o.e.getBoundingClientRect(); if (!hit(r)) continue; let a = 1; for (const s of o.fade) a *= +s.opacity; if (a < .02) continue;
      g.save(); g.setTransform(k, 0, 0, k, -X * k, -Y * k); let gone = false; for (const [e, s] of o.clip) { const b = e.getBoundingClientRect(); if (!hit(b)) { gone = true; break; } this.shape(b, s); g.clip(); } if (gone) { g.restore(); continue; } g.globalAlpha = a;
      try {
        if (o.kind === 0) { g.fillStyle = o.s.backgroundColor; this.shape(r, o.s); g.fill(); }
        else if (o.kind === 1) {
          const e = o.e, W = e.naturalWidth || e.videoWidth || e.width, H = e.naturalHeight || e.videoHeight || e.height; if (W && H) {
            const f = o.s.objectFit, m = f === 'cover' ? Math.max(r.width / W, r.height / H) : f === 'contain' ? Math.min(r.width / W, r.height / H) : 0, w = m ? W * m : r.width, h = m ? H * m : r.height;
            if (m) { g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); } g.drawImage(e, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h); }
        } else {
          const s = o.s; g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; const up = s.textTransform === 'uppercase';
          for (const [from, to, word] of this.split(o.n)) { this.range.setStart(o.n, from); this.range.setEnd(o.n, to); const b = this.range.getBoundingClientRect(); if (!hit(b)) continue; const q = g.measureText(up ? word.toUpperCase() : word), A = q.fontBoundingBoxAscent, D = q.fontBoundingBoxDescent, v = b.height / (A + D); g.save(); g.translate(b.left, b.top + A * v); g.scale(b.width / q.width, v); g.fillText(up ? word.toUpperCase() : word, 0, 0); g.restore(); }
        }
      } catch { /* a picture that is still loading */ }
      g.restore();
    }
  }
}
