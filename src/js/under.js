/* The name in the corner stays readable: words that scroll under it dissolve just around it, by a mask on those words only. */
const WORDS = 'h1,h2,h3,h4,p,dt,dd,blockquote,strong,.cp>span,.tabs2 button,.pill,.fc a,.mail,.hey canvas,#stage canvas', EASE = 14, OUT = 40;

export function under(name, root) {
  const near = new Set(); let io = null, wait = 0;
  const free = (e) => { for (const p of ['mask', '-webkit-mask']) e.style.removeProperty(p); };
  /* only words close to the top edge are measured in every frame */
  const watch = () => {
    io?.disconnect(); near.forEach(free); near.clear(); io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? near.add(e.target) : (near.delete(e.target), free(e.target)); }), { rootMargin: `40px 0px ${160 - innerHeight}px 0px` });
    root.querySelectorAll(WORDS).forEach((e) => io.observe(e));
  };
  new MutationObserver(() => { clearTimeout(wait); wait = setTimeout(watch, 200); }).observe(root, { childList: true, subtree: true });
  addEventListener('resize', watch); watch();
  return () => {
    if (!near.size) return; const n = name.getBoundingClientRect(), R = innerWidth < 821 ? innerWidth + 60 : n.right + 8, /* on phones the whole line fades, half a word would look broken */ B = n.bottom + 4;
    const all = [...near].map((e) => {
      if (!e.isConnected) return [e]; const r = e.getBoundingClientRect(), x = R - r.left, y = B - r.top;
      if (x < 0 || y < 0 || r.bottom < n.top - 8 || !r.width) return [e];
      if (e.parentElement.id === 'stage') { const w = e.parentElement.querySelector('.win')?.getBoundingClientRect(); if (!w || (w.left < R && w.bottom > n.top)) return [e]; } /* a picture is never cut */
      return [e, x, y];
    });
    for (const [e, x, y] of all) {
      if (x === undefined) { if (e.style.mask) free(e); continue; }
      const box = `-${OUT}px -${OUT}px/calc(100% + ${OUT * 2}px) calc(100% + ${OUT * 2}px) no-repeat border-box no-clip`, side = (to, v) => `linear-gradient(${to},#0000 ${v + OUT}px,#000 ${v + OUT + EASE}px) ${box}`;
      e.style.setProperty('-webkit-mask', `${side('to right', x)},${side('to bottom', y)}`); e.style.setProperty('mask', `${side('to right', x)},${side('to bottom', y)}`);
    }
  };
}
