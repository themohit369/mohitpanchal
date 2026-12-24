import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clamp } from "./math";

export interface Reel { show: (item: HTMLElement) => void; stop: () => void }

/**
 * How small things get far from the middle, and how soon (part of the row's width). Words stay larger than pictures, to be readable.
 * Drift is how far the row slides by itself for each pixel the page scrolls.
 */
const LOOKS = { work: { smallest: 0.28, reach: 0.34, drift: 0.4 }, quotes: { smallest: 0.7, reach: 0.4, drift: 0.25 } };
/** On phones one picture fills the screen, so those beside it stay nearly as large. */
const PHONE = { smallest: 0.7, reach: 0.6 };

/**
 * A row on the home page: work or testimonials. It is moved by mouse, by touch, or with a sideways swipe on a trackpad,
 * so scrolling down always moves the page, and the row slides along a little to show that there is more.
 * The one in the middle is the largest. The row has no end: what leaves on one side comes back on the other.
 * Only a row too short to fill the screen twice stops at its ends.
 * `reached` hears of every new one in the middle, and the way the row went.
 */
export function createReel(host: HTMLElement, calm: boolean, reached: (item: HTMLElement, way: number) => void): Reel | null {
  const row = host.querySelector<HTMLElement>(".rl"), items = [...host.querySelectorAll<HTMLElement>(".rl-i")], n = items.length;
  if (!row || !n) return null;
  const look = host.dataset.row === "quotes" ? LOOKS.quotes : LOOKS.work;
  const undo: (() => void)[] = [], at = { x: 0 };
  let wide = 0, round = 0, slide = 0, lastY = NaN, main = -1, started = false, idle = 0;
  let boxes: { middle: number; width: number }[] = [];
  let glide: gsap.core.Tween | null = null, aim = { item: 0, off: 0 }, from: { id: number; x: number; at: number } | null = null;

  const listen = <E extends Event>(type: string, fn: (e: E) => void, options?: AddEventListenerOptions) => {
    host.addEventListener(type, fn as EventListener, options);
    undo.push(() => host.removeEventListener(type, fn as EventListener, options));
  };

  // A place is the point of the row that stands in the middle of the screen. `round` is the length of one full turn, 0 for a row with ends.
  /** From a place to an item, the short way. */
  const to = (i: number, x: number) => { const d = boxes[i].middle - x; return round ? d - round * Math.round(d / round) : d; };
  const nearest = (x: number) => boxes.reduce((best, _, i) => (Math.abs(to(i, x)) < Math.abs(to(best, x)) ? i : best), 0);
  const inside = (x: number) => (round ? x : clamp(x, boxes[0].middle, boxes[n - 1].middle));
  const beside = (i: number, step: number) => (round ? (i + step + n) % n : clamp(i + step, 0, n - 1));
  /** Where the row is now: its own place plus the slide that comes from the page scroll. */
  const place = () => inside(at.x + slide);

  // Distances from the middle are squeezed by a smooth curve. Sizes and gaps both follow from it, so items never overlap.
  const squeeze = (u: number) => { const { smallest, reach } = wide <= 820 ? PHONE : look, k = wide * reach; return smallest * u + (1 - smallest) * k * Math.atan(u / k); };
  const draw = () => {
    const x = place(), near = nearest(x);
    // The browser scrolls the row when something in it gets the focus. The row moves by itself, so that is undone.
    if (host.scrollLeft) host.scrollLeft = 0;
    if (near !== main && main >= 0 && started) reached(items[near], to(main, x) < 0 ? -1 : 1);
    main = near;
    items.forEach((el, i) => {
      const { middle, width } = boxes[i], d = to(i, x), a = squeeze(d - width / 2), b = squeeze(d + width / 2);
      el.style.transform = `translate3d(${(a + b) / 2 + wide / 2 - middle}px,0,0) scale(${(b - a) / width})`;
      el.classList.toggle("far", i !== near);
    });
  };
  const move = (x: number) => { at.x = inside(x) - slide; draw(); };
  /** Glides `at` to a value of its own, without the slide. */
  const run = (x: number, duration: number) => {
    glide?.kill();
    const item = nearest(x);
    aim = { item, off: -to(item, x) };
    if (calm) { at.x = x; draw(); return; }
    glide = gsap.to(at, { x, duration, ease: "expo.out", onUpdate: draw });
  };
  const go = (x: number, duration = 1.1) => { at.x = place() - slide; run(inside(x) - slide, duration); };
  const goTo = (i: number, duration?: number) => { const x = place(); go(x + to(i, x), duration); };
  /** After a move the row rests on an item, and always at least one further along, so it never springs back. */
  const rest = (start: number, moved: number, x: number, duration?: number) => {
    const near = nearest(x), item = near === start && Math.abs(moved) > 40 && Math.abs(moved) < wide / 2 ? beside(start, Math.sign(moved)) : near;
    go(x + to(item, x), duration);
  };

  /** The row starts on the second one, with the first beside it. A short row starts where the left side is filled. */
  const first = () => (round ? 1 : Math.max(0, boxes.findIndex((b, i) => i === n - 1 || squeeze(boxes[0].middle - boxes[0].width / 2 - b.middle) < -wide * 0.4)));

  /** Pictures report their shape when they load, so the row is measured again and keeps what is in the middle. */
  const measure = () => {
    const known = boxes.length > 0, moving = !!glide?.isActive(), item = !known ? 0 : moving ? aim.item : nearest(at.x), left = known ? -to(item, at.x) : 0;
    wide = host.clientWidth;
    boxes = items.map((el) => ({ middle: el.offsetLeft + el.offsetWidth / 2, width: el.offsetWidth }));
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0, turn = boxes[n - 1].middle + boxes[n - 1].width / 2 + gap - (boxes[0].middle - boxes[0].width / 2);
    // How much of the row the screen shows, before the squeeze.
    let seen = 0;
    while (seen < turn && squeeze(seen) < wide / 2) seen += 40;
    round = n > 3 && turn > seen * 2 + Math.max(...boxes.map((b) => b.width)) ? turn : 0;
    if (!started) { at.x = boxes[first()].middle + (calm ? 0 : wide * 0.9); draw(); return; }
    at.x = boxes[item].middle + left;
    if (moving) run(boxes[item].middle + aim.off, 1.1); else draw();
  };
  host.classList.add("run");
  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(host);
  items.forEach((el) => sizes.observe(el));

  // The row slides in when it is reached, which also shows that it moves sideways.
  const arrival = ScrollTrigger.create({
    trigger: host, start: "top 75%", once: true,
    onEnter: () => { if (started) return; started = true; run(boxes[first()].middle, 1.8); },
  });

  // No slide while the row is in the middle of the screen, so there the first one shown stands in its centre.
  const follow = () => {
    if (scrollY === lastY || from) return;
    lastY = scrollY;
    const r = host.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    slide = (innerHeight / 2 - (r.top + r.height / 2)) * look.drift;
    if (started) draw();
  };
  if (!calm) { gsap.ticker.add(follow); undo.push(() => gsap.ticker.remove(follow)); }

  // Drag. The browser keeps up and down swipes for the page (touch-action in the style sheet).
  let dragged = false, speed = 0, last = { x: 0, t: 0 }, swipe: { item: number; x: number } | null = null;
  listen<PointerEvent>("pointerdown", (e) => {
    if (e.button || !e.isPrimary) return;
    started = true;
    dragged = false;
    const x = place();
    glide?.kill();
    from = { id: e.pointerId, x: e.clientX, at: x };
    last = { x: e.clientX, t: e.timeStamp };
    speed = 0;
  });
  listen<PointerEvent>("pointermove", (e) => {
    if (!from || e.pointerId !== from.id) return;
    if (!dragged) {
      if (Math.abs(e.clientX - from.x) < 6) return;
      dragged = true;
      host.setPointerCapture(e.pointerId);
      host.classList.add("drag");
    }
    const t = Math.max(1, e.timeStamp - last.t);
    speed = speed * 0.6 + ((last.x - e.clientX) / t) * 0.4;
    last = { x: e.clientX, t: e.timeStamp };
    move(from.at + from.x - e.clientX);
  });
  const release = (e: PointerEvent) => {
    if (!from || e.pointerId !== from.id) return;
    const start = from.at;
    from = null;
    host.classList.remove("drag");
    if (!dragged) { goTo(nearest(place())); return; }
    // A throw carries on for a while.
    const x = place() + (e.timeStamp - last.t < 80 ? speed * 380 : 0);
    rest(nearest(start), x - start, x);
  };
  listen("pointerup", release);
  listen("pointercancel", release);
  listen("dragstart", (e) => e.preventDefault());
  // Letting go after a drag must not open the project under the pointer.
  listen("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, { capture: true });

  // A sideways swipe moves the row, anything else is left to the page.
  listen<WheelEvent>("wheel", (e) => {
    const x = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (Math.abs(x) <= (e.shiftKey ? 0 : Math.abs(e.deltaY))) return;
    e.preventDefault();
    e.stopPropagation();
    started = true;
    glide?.kill();
    const begin = (swipe ??= { item: nearest(place()), x: place() });
    move(place() + x * (e.deltaMode ? 16 : 1));
    clearTimeout(idle);
    idle = window.setTimeout(() => { swipe = null; rest(begin.item, place() - begin.x, place(), 0.8); }, 140);
  }, { passive: false });

  listen<KeyboardEvent>("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const inner = items.findIndex((el) => el.contains(document.activeElement));
    // Testimonials hold nothing to focus, so there the keys move the row itself.
    if (inner < 0) { started = true; goTo(beside(glide?.isActive() ? aim.item : nearest(place()), step)); return; }
    items[beside(inner, step)].querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });
  });

  return {
    show(item) { const i = items.indexOf(item); if (i >= 0) { started = true; goTo(i); } },
    stop() {
      glide?.kill();
      clearTimeout(idle);
      arrival.kill();
      sizes.disconnect();
      undo.forEach((f) => f());
      host.classList.remove("run", "drag");
      items.forEach((el) => { el.style.transform = ""; el.classList.remove("far"); });
    },
  };
}
