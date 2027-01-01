/* Is there writing in this part of the window? For the stone (it never lies over words) and for the name in the corner (it goes while words pass under it). 30 Dec, the user */
const range = document.createRange(); let list = [], made = -1e9;
const texts = () => { if (performance.now() - made < 1200) return list; made = performance.now(); const s = new Set(), w = document.createTreeWalker(document.body, 4, (n) => n.data.trim() && n.parentElement.closest('#view,.tog,.ft') && !n.parentElement.closest('.fly,script,style,select,textarea,[hidden]') ? 1 : 2); for (let n; (n = w.nextNode());) s.add(n); return list = [...s]; };
export const words = (x0, y0, x1, y1) => {
  const hey = document.querySelector('.hey canvas')?.getBoundingClientRect(); /* the drawn heading of the footer is writing too */ if (hey?.width && hey.left < x1 && hey.top < y1 && hey.bottom > y0 && hey.right > x0) return true;
  for (const b of document.querySelectorAll('.ar2 button,.abt.hm .ph,.nc,.vs,.rp')) { const r = b.getBoundingClientRect(); if (r.width && r.right > x0 && r.left < x1 && r.bottom > y0 && r.top < y1) return true; } /* nor over the two arrows of a row or the portrait */
  for (const n of texts()) {
    const e = n.parentElement; if (!e?.isConnected) continue; const b = e.getBoundingClientRect(); if (!b.width || b.right < x0 || b.left > x1 || b.bottom < y0 || b.top > y1) continue;
    range.selectNodeContents(n); for (const r of range.getClientRects()) if (r.width > 1 && r.right > x0 && r.left < x1 && r.bottom > y0 && r.top < y1 && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return true;
  }
  return false;
};
