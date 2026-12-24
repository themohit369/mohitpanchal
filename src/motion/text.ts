import gsap from "gsap";

export type Split = HTMLElement & { _text?: string; _lines?: HTMLElement[]; _tween?: gsap.core.Tween };

/** Splits a headline where its text wraps, so each line can slide up on its own. */
export function splitLines(el: Split) {
  const text = el._text ?? (el._text = el.textContent!.trim().replace(/\s+/g, " "));
  // A line may also wrap after a hyphen, so "conversion-focused" is two pieces. Each piece keeps its own space.
  const words = (text.match(/[^\s-]*-+\s*|[^\s-]+\s*/g) ?? []).map((w) => {
    const i = document.createElement("i");
    i.style.fontStyle = "normal";
    i.textContent = w;
    return i;
  });
  el.replaceChildren(...words);
  const rows: string[][] = [];
  let top: number | null = null;
  words.forEach((w) => {
    if (top === null || Math.abs(w.offsetTop - top) > 4) { rows.push([]); top = w.offsetTop; }
    rows.at(-1)!.push(w.textContent!);
  });
  el._lines = [];
  el.replaceChildren(...rows.map((r) => {
    const outer = document.createElement("span"), inner = document.createElement("span");
    outer.className = "ln";
    inner.textContent = r.join("");
    outer.append(inner);
    el._lines!.push(inner);
    return outer;
  }));
}

export const rise = (lines: ArrayLike<HTMLElement> | HTMLElement[], delay = 0) =>
  gsap.fromTo(lines, { yPercent: 120 }, { yPercent: 0, duration: 1.25, delay, stagger: 0.09, ease: "expo.out", overwrite: true });

/** Small labels type themselves in behind a solid cursor. */
export function typeIn(el: Split, delay = 0) {
  const text = el._text ?? (el._text = el.textContent!), o = { n: 0 };
  el._tween?.kill();
  const set = (n: number) => {
    const k = Math.round(n);
    if (k >= text.length) { el.textContent = text; return; }
    const cursor = document.createElement("span"), rest = document.createElement("span");
    cursor.style.background = "currentColor";
    cursor.textContent = text[k];
    rest.style.opacity = "0";
    rest.textContent = text.slice(k + 1);
    el.replaceChildren(text.slice(0, k), cursor, rest);
  };
  set(0);
  el._tween = gsap.to(o, { n: text.length, duration: Math.min(0.9, 0.2 + text.length * 0.02), delay, ease: "none", onUpdate: () => set(o.n) });
}
