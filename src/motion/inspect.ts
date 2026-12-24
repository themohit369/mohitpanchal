/** Inspect mode: hover to read size, spacing, type and colour of anything on the page; click to pin and measure. */
type Box = DOMRect;
type Sides = [number, number, number, number];
const SKIP = "#top,#menu,#insp-ui,#load,#wipe,#dash,dialog,.skip";

const px = (v: string) => Math.round(parseFloat(v) || 0);
const rgba = (c: string): Sides => { const n = (c.match(/[\d.]+/g) ?? []).map(Number); return n.length < 3 ? [0, 0, 0, 0] : [n[0], n[1], n[2], n[3] ?? 1]; };
const hex = (c: string) => "#" + rgba(c).slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase();
const luminance = (c: string) => {
  const [r, g, b] = rgba(c).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const backdrop = (el: Element | null) => {
  for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (rgba(c)[3] > 0.05) return c; }
  return "rgb(255,255,255)";
};
const short = ([t, r, b, l]: Sides) => (t === r && r === b && b === l ? `${t}` : t === b && l === r ? `${t} ${r}` : `${t} ${r} ${b} ${l}`);
const sides = (s: CSSStyleDeclaration, k: "padding" | "margin") => (["Top", "Right", "Bottom", "Left"] as const).map((d) => Math.max(0, px(s[`${k}${d}`]))) as Sides;

function box(kind: string, x: number, y: number, w: number, h: number): Node[] {
  if (w <= 0 || h <= 0) return [];
  const i = document.createElement("i");
  i.className = kind;
  i.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  return [i];
}
function pill(x: number, y: number, text: number): Node {
  const b = document.createElement("b");
  b.textContent = String(text);
  b.style.cssText = `left:${Math.max(4, Math.min(x, innerWidth - 84))}px;top:${Math.max(4, Math.min(y, innerHeight - 22))}px`;
  return b;
}
function bands(r: Box, [t, right, b, l]: Sides, kind: string, outside = 0): Node[] {
  return [
    ...box(kind, r.left, r.top - outside * t, r.width, t), ...box(kind, r.left, r.bottom - (outside ? 0 : b), r.width, b),
    ...box(kind, r.left - outside * l, r.top, l, r.height), ...box(kind, r.right - (outside ? 0 : right), r.top, right, r.height),
  ];
}

/** Distance to the nearest neighbour on each side. */
function gaps(el: Element, r: Box): Node[] {
  const best = new Map<string, { d: number; x: number; y: number; w: number; h: number }>();
  const near = (k: string, d: number, x: number, y: number, w: number, h: number) => { if (d >= 4 && d <= 320 && d < (best.get(k)?.d ?? Infinity)) best.set(k, { d, x, y, w, h }); };
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (const s of el.parentElement?.children ?? []) {
    const q = s.getBoundingClientRect();
    if (s === el || !q.width || !q.height) continue;
    if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 8) { near("t", r.top - q.bottom, cx, q.bottom, 1, r.top - q.bottom); near("b", q.top - r.bottom, cx, r.bottom, 1, q.top - r.bottom); }
    if (Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 8) { near("l", r.left - q.right, q.right, cy, r.left - q.right, 1); near("r", q.left - r.right, r.right, cy, q.left - r.right, 1); }
  }
  return [...best.values()].flatMap((g) => [...box("z-ln", g.x, g.y, g.w, g.h), g.h > 1 ? pill(g.x + 6, g.y + g.h / 2 - 9, Math.round(g.d)) : pill(g.x + g.w / 2 - 12, g.y - 22, Math.round(g.d))]);
}

/** Distance between the pinned element and the one under the pointer. */
function between(p: Box, r: Box): Node[] {
  const gx = Math.max(p.left - r.right, r.left - p.right), gy = Math.max(p.top - r.bottom, r.top - p.bottom);
  const x = Math.max(p.left, r.left), X = Math.min(p.right, r.right), y = Math.max(p.top, r.top), Y = Math.min(p.bottom, r.bottom), mx = (x + X) / 2, my = (y + Y) / 2;
  return [
    ...(gy > 0 ? [...box("z-ln", mx, Y, 1, gy), pill(mx + 6, Y + gy / 2 - 9, Math.round(gy))] : []),
    ...(gx > 0 ? [...box("z-ln", X, my, gx, 1), pill(X + gx / 2 - 12, my - 22, Math.round(gx))] : []),
  ];
}

function describe(el: Element) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), back = backdrop(el), a = luminance(s.color), b = luminance(back);
  const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), line = parseFloat(s.lineHeight), track = parseFloat(s.letterSpacing);
  const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), picture = /^(IMG|CANVAS|SVG)$/i.test(el.tagName);
  const rows: [string, string, string?][] = [];
  if (!picture) rows.push(["Font", `${s.fontFamily.split(",")[0].replace(/["']/g, "")} ${s.fontWeight}`], ["Size", `${+size.toFixed(1)} / ${line ? +line.toFixed(1) : "auto"}${track ? ` · ${(track / size).toFixed(3)}em` : ""}`], ["Text", hex(s.color), s.color]);
  rows.push(["Back", hex(back), back]);
  if (!picture) rows.push(["Contrast", `${contrast.toFixed(2)}:1 · AA ${contrast >= (large ? 3 : 4.5) ? "pass" : "fail"}`]);
  rows.push(["Padding", short(sides(s, "padding"))], ["Margin", short(sides(s, "margin"))]);
  if (/flex|grid/.test(s.display) && s.gap !== "normal" && s.gap !== "0px") rows.push(["Gap", s.gap]);
  const css = `font-family: ${s.fontFamily};\nfont-size: ${s.fontSize};\nfont-weight: ${s.fontWeight};\nline-height: ${s.lineHeight};\nletter-spacing: ${s.letterSpacing};\ncolor: ${hex(s.color)};\nbackground: ${hex(back)};\npadding: ${s.padding};\nmargin: ${s.margin};\nborder-radius: ${s.borderRadius};`;
  return { name: el.tagName.toLowerCase(), size: `${Math.round(r.width)} × ${Math.round(r.height)}`, rows, css };
}

const make = (tag: string, text = "") => { const e = document.createElement(tag); e.textContent = text; return e; };
function card(el: Element, pinned: boolean): { nodes: Node[]; css: string } {
  const d = describe(el), title = make("p"), list = make("dl");
  title.append(make("span", d.name), make("span", d.size));
  d.rows.forEach(([k, v, swatch]) => {
    const dd = make("dd", v);
    if (swatch) { const u = make("u"); u.style.background = swatch; dd.prepend(u); }
    list.append(make("dt", k), dd);
  });
  const nodes: Node[] = [title, list];
  if (pinned) { const b = make("button", "Copy CSS") as HTMLButtonElement; b.type = "button"; nodes.push(b); }
  return { nodes, css: d.css };
}

async function copy(text: string, button: HTMLElement) {
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;opacity:0";
    document.body.append(t);
    t.select();
    ok = document.execCommand("copy");
    t.remove();
  }
  button.textContent = ok ? "Copied" : "Could not copy";
  setTimeout(() => { button.textContent = "Copy CSS"; }, 1400);
}

/** Turns inspect mode on. Returns the function that turns it off. */
export function startInspect(onExit: () => void): () => void {
  const ui = make("div"), layer = make("div"), panel = make("div"), stop = new AbortController(), { signal } = stop;
  ui.id = "insp-ui";
  layer.className = "iv";
  panel.setAttribute("role", "status");
  ui.append(layer, panel);
  document.body.append(ui);
  document.documentElement.classList.add("insp");
  let pin: Element | null = null, over: Element | null = null, drawn: Element | null = null, css = "", frame = 0;

  const draw = () => {
    frame = 0;
    if (pin && !pin.isConnected) pin = null;
    if (over && !over.isConnected) over = null;
    const el = over ?? pin;
    if (!el) {
      layer.replaceChildren();
      panel.replaceChildren(make("p", "Hover anything. Click to pin."));
      panel.className = "ip m idle";
      panel.style.cssText = "";
      drawn = null;
      return;
    }
    const r = el.getBoundingClientRect(), s = getComputedStyle(el), q = el.parentElement!.getBoundingClientRect(), pinned = pin?.getBoundingClientRect();
    layer.replaceChildren(
      ...bands(r, sides(s, "padding"), "z-pd"), ...bands(r, sides(s, "margin"), "z-mg", 1),
      ...(q.width > r.width + 2 && q.height > r.height + 2 ? box("z-pa", q.left, q.top, q.width, q.height) : []),
      ...box("z-ol", r.left, r.top, r.width, r.height),
      ...(pinned ? box("z-pn", pinned.left, pinned.top, pinned.width, pinned.height) : []),
      ...(pinned && over && over !== pin ? between(pinned, r) : gaps(el, r)),
    );
    const show = pin ?? el, t = show.getBoundingClientRect(), m = 10;
    if (drawn !== show) { const c = card(show, !!pin); panel.replaceChildren(...c.nodes); css = c.css; drawn = show; panel.className = `ip m${pin ? " on" : ""}`; }
    const w = panel.offsetWidth, h = panel.offsetHeight;
    let x = t.right + m, y = t.top;
    if (x + w > innerWidth - m) x = t.left - w - m;
    if (x < m) { x = Math.min(Math.max(m, t.left), innerWidth - w - m); y = t.bottom + m; if (y + h > innerHeight - m) y = t.top - h - m; }
    panel.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(58, Math.min(y, innerHeight - h - m)))}px)`;
  };
  const ask = () => { frame ||= requestAnimationFrame(draw); };
  const find = (t: EventTarget | null): Element | null => {
    if (!(t instanceof Element)) return null;
    const el = t.closest(".ln")?.parentElement ?? t; // a split headline counts as one element
    return el.closest(SKIP) || el === document.body || el === document.documentElement || el.id === "main" ? null : el;
  };

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || ui.contains(e.target as Node)) return;
    const t = find(e.target);
    if (t !== over) { over = t; if (!pin) drawn = null; ask(); }
  }, { passive: true, signal });
  addEventListener("click", (e) => {
    const t = e.target as Element;
    if (panel.contains(t)) { const b = t.closest("button"); if (b) void copy(css, b); return; }
    if (!e.detail || t.closest?.(SKIP)) return;
    e.preventDefault();
    e.stopPropagation();
    const el = find(t);
    pin = el === pin ? null : el;
    over = el;
    drawn = null;
    ask();
  }, { capture: true, signal });
  for (const type of ["pointerdown", "mousedown"]) addEventListener(type, (e) => { if ((e.target as Element).closest?.(".pit")) e.stopPropagation(); }, { capture: true, signal });
  addEventListener("scroll", ask, { passive: true, signal });
  addEventListener("resize", ask, { signal });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (pin) { pin = null; drawn = null; ask(); } else onExit();
  }, { signal });
  draw();
  return () => { stop.abort(); cancelAnimationFrame(frame); ui.remove(); document.documentElement.classList.remove("insp"); };
}
