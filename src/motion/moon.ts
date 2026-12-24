import { clamp, mix } from "./math";

export type MoonState = "idle" | "play" | "lost" | "won";
export interface MoonGame { play: () => void; stop: () => void }

interface Cell { x: number; y: number; size: number; /** Offset while the pointer pushes it. */ ox: number; oy: number; brick: boolean; alive: boolean }
interface Bit { x: number; y: number; vx: number; vy: number; size: number; life: number }
interface Orbit { rx: number; ry: number; turn: number; dots: number[]; speed: number }

const TAU = Math.PI * 2;
/** The number falls apart once this share of it is left, so a round stays short. */
const LAST = 0.3;

/** The same "random" numbers on every visit, so the shape does not change on resize. */
function dice(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** A small round moon in four greys. */
function paintMoon() {
  const n = 26, c = document.createElement("canvas"), g = c.getContext("2d")!, roll = dice(7);
  const greys = ["#8f8f8a", "#adada7", "#cbcbc5", "#e6e6e0"];
  const craters = [[0.36, 0.34, 0.13], [0.62, 0.52, 0.17], [0.4, 0.7, 0.1], [0.7, 0.26, 0.08], [0.22, 0.54, 0.07]];
  c.width = c.height = n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n, v = (y + 0.5) / n, dx = u * 2 - 1, dy = v * 2 - 1, d = dx * dx + dy * dy;
    if (d > 1) continue;
    let light = 0.62 + 0.55 * (-dx * 0.55 - dy * 0.6) - d * 0.12 + (roll() - 0.5) * 0.22;
    for (const [a, b, r] of craters) if (Math.hypot(u - a, v - b) < r) light -= 0.24;
    g.fillStyle = greys[clamp(Math.floor(light * 4), 0, 3)];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

/**
 * The 404 page: a big 404 made of pixels with a moon in orbit around it.
 * Play sends the moon down to a paddle, and it breaks the number pixel by pixel.
 */
export function createMoonGame(canvas: HTMLCanvasElement, calm: boolean, tell: (state: MoonState, left: number) => void): MoonGame {
  const g = canvas.getContext("2d")!, moon = paintMoon(), stop = new AbortController(), { signal } = stop;
  /** Size of one pixel of the number, and the size it would have if the number filled the screen. The moon goes by the second. */
  let w = 0, h = 0, unit = 8, full = 16, cols = 66, radius = 30, total = 0, left = 0, frame = 0, last = 0, clock = 1.15;
  let ink = "#0a0a0a", line = "#d9d9d4";
  let state: MoonState = "idle", launch = 0;
  let cells: Cell[] = [], bits: Bit[] = [], orbits: Orbit[] = [];
  const ball = { x: 0, y: 0, vx: 0, vy: 0 }, from = { x: 0, y: 0 }, middle = { x: 0, y: 0 };
  const paddle = { x: 0, w: 120, h: 8, y: 0, key: 0 }, pointer = { x: -999, y: -999 };

  const point = (o: Orbit, a: number) => {
    const x = Math.cos(a) * o.rx, y = Math.sin(a) * o.ry, c = Math.cos(o.turn), s = Math.sin(o.turn);
    return { x: middle.x + x * c - y * s, y: middle.y + x * s + y * c };
  };
  const togo = () => Math.max(0, Math.ceil(left - total * LAST));
  const set = (next: MoonState) => { state = next; tell(next, togo()); };

  /** Draws 404 very small, then turns each dot of it into a pixel, with a worn edge and loose dust around it. */
  function shape() {
    cols = w < 600 ? 42 : 66;
    const roll = dice(404), wide = Math.min(w * (w < 600 ? 0.94 : 0.74), h * 1.75);
    full = Math.max(4, Math.round(wide / cols));
    unit = Math.round(full / 2);
    const rows = Math.ceil(cols * 0.6), t = document.createElement("canvas"), p = t.getContext("2d", { willReadFrequently: true })!;
    t.width = cols;
    t.height = rows;
    p.font = `700 100px "Inter Tight",Arial,sans-serif`;
    const m = p.measureText("404"), size = (100 * (cols - 2)) / m.width;
    p.font = `700 ${size}px "Inter Tight",Arial,sans-serif`;
    p.textAlign = "center";
    p.textBaseline = "alphabetic";
    p.fillText("404", cols / 2, rows / 2 + size * 0.36);
    const data = p.getImageData(0, 0, cols, rows).data;
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && data[(y * cols + x) * 4 + 3] > 120;
    middle.x = w / 2;
    middle.y = h * (w < 600 ? 0.42 : 0.44);
    const x0 = Math.round(middle.x - (cols * unit) / 2), y0 = Math.round(middle.y - (rows * unit) / 2);
    const near = (x: number, y: number, r: number) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (on(x + i, y + j)) return true; return false; };
    cells = [];
    for (let y = -4; y < rows + 4; y++) for (let x = -5; x < cols + 5; x++) {
      const at = { x: x0 + x * unit, y: y0 + y * unit, ox: 0, oy: 0, alive: true };
      if (on(x, y)) {
        const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1), luck = roll();
        if (luck < (edge ? 0.13 : 0.025)) continue;
        cells.push({ ...at, size: unit, brick: true });
      } else {
        const luck = roll(), chance = near(x, y, 1) ? 0.3 : near(x, y, 2) ? 0.12 : near(x, y, 4) ? 0.03 : 0;
        if (luck < chance) { const s = Math.max(2, Math.round(unit * (0.25 + roll() * 0.4))); cells.push({ ...at, x: at.x + roll() * (unit - s), y: at.y + roll() * (unit - s), size: s, brick: false }); }
      }
    }
    total = left = cells.filter((c) => c.brick).length;
  }

  function layout() {
    const box = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), s = getComputedStyle(canvas);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    ink = s.getPropertyValue("--fg").trim() || ink;
    line = s.getPropertyValue("--mut").trim() || line;
    shape();
    radius = clamp(full * 3.4, 20, 52);
    paddle.w = clamp(w * 0.13, 92, 190);
    paddle.y = h - 14;
    paddle.x = w / 2;
    // The moon stays close to the number, and never leaves the picture.
    const turn = -0.3, tall = (rx: number) => Math.hypot(rx * Math.sin(turn), rx * 0.5 * Math.cos(turn));
    const room = Math.min(middle.y, h - middle.y) - radius - 12, wish = Math.min((cols * unit) / 2 + radius * 1.5, w / 2 - radius - 12);
    const own = Math.min(wish, (wish * room) / tall(wish)), reach = Math.min(own * 1.4, w * 0.48);
    orbits = [
      { rx: reach, ry: reach * 0.3, turn: -0.12, dots: [0.9, 3.7], speed: 0.1 },
      { rx: own, ry: own * 0.5, turn, dots: [2.6, 5.4], speed: -0.07 },
    ];
    bits = [];
  }

  function burst(c: Cell, speed: number) {
    const a = Math.atan2(c.y - ball.y, c.x - ball.x) + (Math.random() - 0.5);
    if (!calm) bits.push({ x: c.x, y: c.y, vx: Math.cos(a) * speed * (0.3 + Math.random() * 0.7), vy: Math.sin(a) * speed * (0.3 + Math.random() * 0.7), size: c.size * (0.4 + Math.random() * 0.6), life: 1 });
    c.alive = false;
    if (c.brick) left--;
  }

  /** Breaks what the moon touches. Returns whether it hit part of the number. */
  function crash() {
    let nx = 0, ny = 0, hit = false;
    for (const c of cells) {
      if (!c.alive || !c.brick) continue;
      const dx = ball.x - (c.x + unit / 2), dy = ball.y - (c.y + unit / 2), d = Math.hypot(dx, dy);
      if (d < radius + unit * 0.4) { hit = true; nx += dx / (d || 1); ny += dy / (d || 1); }
    }
    if (!hit) return;
    const n = Math.hypot(nx, ny) || 1, dot = (ball.vx * nx + ball.vy * ny) / n;
    if (dot < 0) { ball.vx -= (2 * dot * nx) / n; ball.vy -= (2 * dot * ny) / n; }
    // Never fly almost level, or the moon would take ages to come back.
    const speed = Math.hypot(ball.vx, ball.vy);
    if (Math.abs(ball.vy) < speed * 0.25) { ball.vy = speed * 0.25 * (Math.sign(ball.vy) || 1); ball.vx = Math.sign(ball.vx) * Math.sqrt(speed * speed - ball.vy * ball.vy); }
    for (const c of cells) if (c.alive && Math.hypot(ball.x - c.x - unit / 2, ball.y - c.y - unit / 2) < radius + unit * 3.5) burst(c, 260);
    if (!togo()) { cells.forEach((c) => c.alive && burst(c, 420)); left = 0; set("won"); } else tell("play", togo());
  }

  function fly(dt: number) {
    if (launch > 0) {
      launch = Math.max(0, launch - dt / 0.7);
      const t = 1 - launch, e = 1 - Math.pow(1 - t, 3);
      ball.x = mix(from.x, paddle.x, e);
      ball.y = mix(from.y, paddle.y - radius - 2, e);
      if (!launch) { const speed = clamp(h * 1.05, 480, 940); const a = clamp(Math.atan2(middle.x - ball.x, ball.y - middle.y), -1.1, 1.1); ball.vx = Math.sin(a) * speed; ball.vy = -Math.cos(a) * speed; }
      return;
    }
    const steps = 3;
    for (let i = 0; i < steps && state === "play"; i++) {
      ball.x += (ball.vx * dt) / steps;
      ball.y += (ball.vy * dt) / steps;
      if (ball.x < radius) { ball.x = radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x > w - radius) { ball.x = w - radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < radius) { ball.y = radius; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && ball.y + radius > paddle.y && ball.y < paddle.y + 6 && Math.abs(ball.x - paddle.x) < paddle.w / 2 + radius * 0.6) {
        const speed = Math.min(Math.hypot(ball.vx, ball.vy) * 1.015, 1050), hit = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1) * 1.02;
        // The number is small, so the moon leans towards what is left of it. The paddle still decides the rest.
        const rest = cells.filter((c) => c.alive && c.brick), goal = rest[Math.floor(Math.random() * rest.length)];
        const a = goal ? mix(hit, Math.atan2(goal.x - ball.x, ball.y - goal.y), 0.75) : hit;
        ball.vx = Math.sin(a) * speed;
        ball.vy = -Math.cos(a) * speed;
        ball.y = paddle.y - radius;
      }
      crash();
      if (ball.y > h + radius * 2) set("lost");
    }
  }

  function draw() {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = line;
    g.globalAlpha = 0.55;
    g.lineWidth = 1;
    g.setLineDash([3, 4]);
    orbits.forEach((o) => { g.beginPath(); g.ellipse(middle.x, middle.y, o.rx, o.ry, o.turn, 0, TAU); g.stroke(); });
    g.setLineDash([]);
    g.globalAlpha = 1;
    g.fillStyle = ink;
    for (const c of cells) if (c.alive) g.fillRect(Math.round(c.x + c.ox), Math.round(c.y + c.oy), c.size, c.size);
    orbits.forEach((o) => o.dots.forEach((a) => { const p = point(o, a + clock * o.speed); g.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 7, 7); }));
    for (const b of bits) { g.globalAlpha = Math.min(1, b.life * 1.6); g.fillRect(b.x, b.y, b.size, b.size); }
    g.globalAlpha = 1;
    if (state === "play") g.fillRect(Math.round(paddle.x - paddle.w / 2), paddle.y, Math.round(paddle.w), paddle.h);
    g.imageSmoothingEnabled = false;
    g.drawImage(moon, Math.round(ball.x - radius), Math.round(ball.y - radius), radius * 2, radius * 2);
    g.strokeStyle = line;
    g.beginPath();
    g.arc(ball.x, ball.y, radius + 9, 0, TAU);
    g.stroke();
  }

  /** While nobody plays, the moon goes round and the pixels step aside for the pointer. */
  function drift(dt: number) {
    if (!calm) clock += dt;
    const p = point(orbits[1], -1.35 + clock * 0.16);
    const ease = state === "idle" ? 1 : 1 - Math.pow(0.02, dt);
    ball.x = mix(ball.x, p.x, ease);
    ball.y = mix(ball.y, p.y, ease);
  }

  function push(dt: number) {
    const reach = unit * 10, k = 1 - Math.pow(0.0008, dt);
    for (const c of cells) {
      const dx = c.x - pointer.x, dy = c.y - pointer.y, d = Math.hypot(dx, dy), f = state !== "play" && d < reach ? ((1 - d / reach) ** 2 * unit * 5) / (d || 1) : 0;
      c.ox = mix(c.ox, dx * f, k);
      c.oy = mix(c.oy, dy * f, k);
    }
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    if (state === "play") {
      if (!calm) clock += dt;
      if (paddle.key) paddle.x += paddle.key * w * 0.9 * dt;
      paddle.x = clamp(paddle.x, paddle.w / 2, w - paddle.w / 2);
      fly(dt);
    } else drift(dt);
    if (!calm) push(dt);
    bits = bits.filter((b) => { b.life -= dt * 1.1; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.life > 0; });
    draw();
  };

  const play = () => {
    if (state === "play") return;
    cells.forEach((c) => { c.alive = true; });
    left = total;
    bits = [];
    from.x = ball.x;
    from.y = ball.y;
    launch = 1;
    set("play");
  };

  const steer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    paddle.x = pointer.x;
  };
  addEventListener("pointermove", steer, { passive: true, signal });
  canvas.addEventListener("pointerdown", (e) => { steer(e); play(); }, { signal });
  canvas.addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; }, { signal });
  addEventListener("keydown", (e) => {
    if (state !== "play" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    paddle.key = e.key === "ArrowLeft" ? -1 : 1;
  }, { signal });
  addEventListener("keyup", () => { paddle.key = 0; }, { signal });
  const sized = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1) return;
    layout();
    set("idle");
  });
  layout();
  sized.observe(canvas);
  void document.fonts.load('700 40px "Inter Tight"', "404").then(() => { if (!signal.aborted && state === "idle") layout(); });
  frame = requestAnimationFrame(tick);

  return { play, stop: () => { stop.abort(); sized.disconnect(); cancelAnimationFrame(frame); } };
}
