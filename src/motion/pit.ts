import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type MatterNS from "matter-js";
import { clamp } from "./math";

type Tag = MatterNS.Body & { w: number; h: number; gone?: boolean };
export interface Pit { filter: (group: string) => void; stop: () => void }

/** The pile of tool tags: they fall in when the section arrives and can be dragged and thrown. */
export function createPit(host: HTMLElement, Matter: typeof MatterNS, velocity: () => number): Pit {
  const { Engine, Bodies, Body, Composite, Constraint } = Matter;
  const tags = [...host.querySelectorAll<HTMLElement>(".peb")];
  const world = Engine.create({ gravity: { x: 0, y: 1.25, scale: 0.001 } });
  const w = host.clientWidth, h = host.clientHeight, undo: (() => void)[] = [];
  let drag: MatterNS.Constraint | null = null, running = false;

  const wall = (x: number, y: number, a: number, b: number) => Bodies.rectangle(x, y, a, b, { isStatic: true, collisionFilter: { category: 1 } });
  Composite.add(world.world, [wall(w / 2, h + 50, w * 3, 100), wall(-50, h / 2 - 600, 100, h * 2 + 1800), wall(w + 50, h / 2 - 600, 100, h * 2 + 1800)]);

  const spawn = (b: Tag, i: number) => {
    Body.setPosition(b, { x: 60 + Math.random() * (w - 120), y: -40 - i * 16 });
    Body.setVelocity(b, { x: 0, y: 0 });
    Body.setAngle(b, (Math.random() - 0.5) * 1.2);
    b.collisionFilter.mask = 0xffffffff;
    b.gone = false;
  };
  const listen = (el: HTMLElement, type: string, fn: (e: PointerEvent) => void) => {
    el.addEventListener(type, fn as EventListener);
    undo.push(() => el.removeEventListener(type, fn as EventListener));
  };

  const bodies = tags.map((el) => {
    const b = Bodies.rectangle(0, 0, el.offsetWidth, el.offsetHeight, { restitution: 0.28, friction: 0.35, frictionAir: 0.012, chamfer: { radius: Math.max(2, Math.min(el.offsetHeight / 2 - 1, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0)) } }) as Tag;
    b.w = el.offsetWidth;
    b.h = el.offsetHeight;
    el.style.transform = "translateY(-400px)";
    listen(el, "pointerdown", (e) => {
      const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      e.preventDefault();
      drag = Constraint.create({ pointA: { x, y }, bodyB: b, pointB: { x: x - b.position.x, y: y - b.position.y }, stiffness: 0.24, damping: 0.1, length: 0 });
      Composite.add(world.world, drag);
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    });
    listen(el, "pointermove", (e) => {
      if (!drag || drag.bodyB !== b) return;
      const r = host.getBoundingClientRect();
      drag.pointA = { x: clamp(e.clientX - r.left, 0, w), y: clamp(e.clientY - r.top, 0, h) };
    });
    const release = () => { if (drag) { Composite.remove(world.world, drag); drag = null; } el.style.cursor = ""; };
    listen(el, "pointerup", release);
    listen(el, "pointercancel", release);
    return b;
  });

  ScrollTrigger.create({
    trigger: host, start: "top bottom", once: true,
    onEnter: () => { running = true; bodies.forEach((b, i) => { spawn(b, i); Composite.add(world.world, b); }); },
  });

  const tick = (_: number, dt: number) => {
    if (!running) return;
    const r = host.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    world.gravity.y = 1.25 - clamp(velocity(), -1, 1) * 1.1;
    Engine.update(world, Math.min(dt, 24));
    bodies.forEach((b, i) => {
      if (b.position.y > h + 400 && b.gone) Body.setPosition(b, { x: b.position.x, y: h + 401 });
      else if (!b.gone && (b.position.y > h + 80 || b.position.x < -80 || b.position.x > w + 80)) spawn(b, 0);
      tags[i].style.transform = `translate(${b.position.x - b.w / 2}px,${b.position.y - b.h / 2}px) rotate(${b.angle}rad)`;
    });
  };
  gsap.ticker.add(tick);

  return {
    filter(group) {
      bodies.forEach((b, i) => {
        if (group && tags[i].dataset.g !== group) {
          b.gone = true;
          b.collisionFilter.mask = 0;
          Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -6 });
        } else if (b.gone) spawn(b, i % 8);
        else Body.setVelocity(b, { x: (Math.random() - 0.5) * 10, y: -9 - Math.random() * 6 });
      });
    },
    stop() { gsap.ticker.remove(tick); undo.forEach((f) => f()); Engine.clear(world); },
  };
}
